import { NextRequest, NextResponse } from "next/server";
import { and, ilike, or, sql, SQL } from "drizzle-orm";
import { db } from "@/db";
import { advocates } from "@/db/schema";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search")?.trim() ?? "";

  const dbQuery = db.select().from(advocates);

  if (search) {
    const where = or(
      ilike(advocates.firstName, `%${search}%`),
      ilike(advocates.lastName, `%${search}%`),
      ilike(advocates.city, `%${search}%`),
      ilike(advocates.degree, `%${search}%`),
      sql`array_to_string(${advocates.specialties}, ' ') ILIKE ${`%${search}%`}`,
    );
    dbQuery.where(where);
  }

  const rows = await dbQuery;

  return NextResponse.json({ data: rows });
}
