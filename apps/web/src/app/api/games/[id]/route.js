import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const result = await sql`
      SELECT 
        id, title, description, cover_image_url, release_date, 
        developer, publisher, platforms, genres, average_rating, total_reviews
      FROM games 
      WHERE id = ${id}
    `;

    if (result.length === 0) {
      return Response.json({ error: "Game not found" }, { status: 404 });
    }

    return Response.json({ game: result[0] });
  } catch (error) {
    console.error("Error fetching game:", error);
    return Response.json({ error: "Failed to fetch game" }, { status: 500 });
  }
}
