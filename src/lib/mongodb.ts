import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
let clientPromise: Promise<MongoClient> | null = null;

// In-memory fallback when MONGODB_URI is not configured
const memoryUsers: string[] = ["mannatgupta146"];

async function getDb() {
  if (!uri) return null;
  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
  }
  const client = await clientPromise;
  return client.db("github_wrapped");
}

export async function recordWrappedUser(username: string): Promise<void> {
  const clean = username.trim().toLowerCase();
  if (!clean) return;

  if (!memoryUsers.includes(clean)) {
    memoryUsers.unshift(clean);
    if (memoryUsers.length > 30) memoryUsers.pop();
  }

  try {
    const db = await getDb();
    if (!db) return;
    await db
      .collection("wrapped_users")
      .updateOne(
        { username: clean },
        { $set: { username: clean, updatedAt: new Date() } },
        { upsert: true }
      );
  } catch {
    // ignore DB errors so GitHub API still works
  }
}

export async function getRecentWrappedUsers(): Promise<string[]> {
  try {
    const db = await getDb();
    if (!db) return memoryUsers;
    const docs = await db
      .collection("wrapped_users")
      .find({})
      .sort({ updatedAt: -1 })
      .limit(20)
      .toArray();
    const names = docs.map((d) => String(d.username));
    return names.length > 0 ? names : memoryUsers;
  } catch {
    return memoryUsers;
  }
}
