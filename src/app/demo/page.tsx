"use client";

import { useEffect, useState } from "react";
import TerminalLoader from "@/components/TerminalLoader";
import WrappedStories from "@/components/WrappedStories";
import type { GitHubWrappedData } from "@/types/github";

export default function DemoPage() {
  const [data, setData] = useState<GitHubWrappedData | null>(null);

  useEffect(() => {
    fetch("/api/github/torvalds?range=2026")
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch(() => {});
  }, []);

  if (!data) {
    return <TerminalLoader username="torvalds" range="2026" />;
  }

  return <WrappedStories data={data} />;
}
