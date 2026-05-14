import { NextRequest, NextResponse } from "next/server";
import { ilike, or, sql, asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { advocates } from "@/db/schema";

const sortDirLookup: Record<string, typeof asc | typeof desc> = {
  asc,
  desc,
};

type AdvocateSortColumn =
  | typeof advocates.firstName
  | typeof advocates.lastName
  | typeof advocates.city;
const sortColumnLookup: Record<string, AdvocateSortColumn> = {
  firstName: advocates.firstName,
  lastName: advocates.lastName,
  city: advocates.city,
};

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search")?.trim() ?? "";
  // sortByQuery is string or ""
  const sortByQuery = searchParams.get("sortBy")?.trim() ?? "";
  // sortDirQuery is string or defaults to "asc"
  const sortDirQuery = searchParams.get("sortDir")?.trim() ?? "asc";
  // sortBy is valid or set to null
  const sortBy = sortColumnLookup[sortByQuery] ?? null;
  // sortDir is valid or set to asc by default
  const sortDir = sortDirLookup[sortDirQuery] ?? asc;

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

  // Only need sortBy to exist, sortDir defaults to asc
  if (sortBy) {
    dbQuery.orderBy(sortDir(sortBy));
  }

  const rows = await dbQuery;

  return NextResponse.json({ data: rows });
}
