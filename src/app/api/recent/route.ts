import { NextResponse } from "next/server";
import { getRecentWrappedUsers } from "@/lib/mongodb";

export async function GET() {
  const users = await getRecentWrappedUsers();
  return NextResponse.json(
    { users },
    { headers: { "Cache-Control": "no-store" } }
  );
}
