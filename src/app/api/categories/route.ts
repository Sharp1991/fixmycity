import { NextResponse } from "next/server";
import { db } from "@/lib/db";


export async function GET() {
  try {
    const result = await db.query(
      `SELECT id, name, slug, description, icon
       FROM public.categories
       WHERE is_active = true
       ORDER BY display_order ASC`
    );

    return NextResponse.json({
      success: true,
      categories: result.rows,
    });
  } catch (error) {
    console.error("Categories API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve categories." },
      { status: 500 }
    );
  }
}
