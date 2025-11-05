import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const gameId = searchParams.get("gameId");
    const userId = searchParams.get("userId");
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = parseInt(searchParams.get("offset")) || 0;

    let query = `
      SELECT 
        r.id, r.user_id, r.game_id, r.rating, r.title, r.content, 
        r.spoiler_warning, r.playtime_hours, r.platform, r.completed, 
        r.likes_count, r.created_at,
        g.title as game_title, g.cover_image_url as game_cover,
        up.username, up.display_name, up.avatar_url
      FROM reviews r
      JOIN games g ON r.game_id = g.id
      LEFT JOIN user_profiles up ON r.user_id = up.user_id
      WHERE 1=1
    `;
    const values = [];
    let paramCount = 0;

    if (gameId) {
      paramCount++;
      query += ` AND r.game_id = $${paramCount}`;
      values.push(gameId);
    }

    if (userId) {
      paramCount++;
      query += ` AND r.user_id = $${paramCount}`;
      values.push(userId);
    }

    query += ` ORDER BY r.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    values.push(limit, offset);

    const reviews = await sql(query, values);
    return Response.json({ reviews });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return Response.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      user_id,
      game_id,
      rating,
      title,
      content,
      spoiler_warning,
      playtime_hours,
      platform,
      completed,
    } = body;

    if (!user_id || !game_id || !rating) {
      return Response.json(
        { error: "User ID, game ID, and rating are required" },
        { status: 400 },
      );
    }

    if (rating < 1 || rating > 5) {
      return Response.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 },
      );
    }

    // Use transaction to create review and update game stats
    const [reviewResult, gameUpdateResult] = await sql.transaction([
      sql`
        INSERT INTO reviews (user_id, game_id, rating, title, content, spoiler_warning, playtime_hours, platform, completed)
        VALUES (${user_id}, ${game_id}, ${rating}, ${title}, ${content}, ${spoiler_warning || false}, ${playtime_hours}, ${platform}, ${completed || false})
        RETURNING *
      `,
      sql`
        UPDATE games 
        SET 
          total_reviews = total_reviews + 1,
          average_rating = (
            SELECT ROUND(AVG(rating)::numeric, 2) 
            FROM reviews 
            WHERE game_id = ${game_id}
          )
        WHERE id = ${game_id}
        RETURNING average_rating, total_reviews
      `,
    ]);

    return Response.json({
      review: reviewResult[0],
      gameStats: gameUpdateResult[0],
    });
  } catch (error) {
    console.error("Error creating review:", error);
    if (error.message.includes("duplicate key")) {
      return Response.json(
        { error: "You have already reviewed this game" },
        { status: 409 },
      );
    }
    return Response.json({ error: "Failed to create review" }, { status: 500 });
  }
}
