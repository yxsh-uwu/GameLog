import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const genre = searchParams.get("genre");
    const platform = searchParams.get("platform");
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = parseInt(searchParams.get("offset")) || 0;

    let query = `
      SELECT 
        id, title, description, cover_image_url, release_date, 
        developer, publisher, platforms, genres, average_rating, total_reviews
      FROM games 
      WHERE 1=1
    `;
    const values = [];
    let paramCount = 0;

    if (search) {
      paramCount++;
      query += ` AND (LOWER(title) LIKE LOWER($${paramCount}) OR LOWER(description) LIKE LOWER($${paramCount}))`;
      values.push(`%${search}%`);
    }

    if (genre) {
      paramCount++;
      query += ` AND $${paramCount} = ANY(genres)`;
      values.push(genre);
    }

    if (platform) {
      paramCount++;
      query += ` AND $${paramCount} = ANY(platforms)`;
      values.push(platform);
    }

    query += ` ORDER BY average_rating DESC, total_reviews DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    values.push(limit, offset);

    const games = await sql(query, values);
    return Response.json({ games });
  } catch (error) {
    console.error("Error fetching games:", error);
    return Response.json({ error: "Failed to fetch games" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      cover_image_url,
      release_date,
      developer,
      publisher,
      platforms,
      genres,
    } = body;

    if (!title) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO games (title, description, cover_image_url, release_date, developer, publisher, platforms, genres)
      VALUES (${title}, ${description}, ${cover_image_url}, ${release_date}, ${developer}, ${publisher}, ${platforms}, ${genres})
      RETURNING *
    `;

    return Response.json({ game: result[0] });
  } catch (error) {
    console.error("Error creating game:", error);
    return Response.json({ error: "Failed to create game" }, { status: 500 });
  }
}
