"use client";

import { useEffect, useState } from "react";
import TerminalLoader from "@/components/ui/TerminalLoader";
import WrappedStories from "@/app/wrapped/_components/WrappedStories";
import type { GitHubWrappedData } from "@/types/github";

export default function DemoPage() {
  const [data, setData] = useState<GitHubWrappedData | null>(null);

  useEffect(() => {
    fetch("/api/github/mannatgupta146?range=2026")
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch(() => {});
  }, []);

  if (!data) {
    return <TerminalLoader username="mannatgupta146" range="2026" />;
  }

  return <WrappedStories data={data} />;
}
