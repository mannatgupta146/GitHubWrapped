"use client";

import UnwrapStudio from "./unwrap/UnwrapStudio";
import type { GitHubWrappedData } from "@/types/github";

export default function WrappedStories({ data }: { data: GitHubWrappedData }) {
  return <UnwrapStudio data={data} />;
}
