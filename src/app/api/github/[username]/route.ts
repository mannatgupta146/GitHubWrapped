import { NextResponse } from "next/server";
import { fetchGitHubWrapped } from "@/lib/github";
import { recordWrappedUser } from "@/lib/mongodb";

export async function GET(
  request: Request,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const { searchParams } = new URL(request.url);
  const rangeParam = searchParams.get("range");
  const range =
    rangeParam === "all" ? "all" : rangeParam === "2025" ? "2025" : "2026";

  if (!username || username.trim().length === 0) {
    return NextResponse.json(
      { error: "Username is required." },
      { status: 400 }
    );
  }

  const source = searchParams.get("source");

  try {
    const data = await fetchGitHubWrapped(username, range);
    if (source !== "compare") {
      void recordWrappedUser(data.username).catch(() => {});
    }
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch GitHub data.";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
