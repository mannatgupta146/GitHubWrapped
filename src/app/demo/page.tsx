"use client";

import { useEffect, useState } from "react";
import TerminalLoader from "@/components/ui/TerminalLoader";
import WrappedStories from "@/app/wrapped/_components/WrappedStories";
import type { GitHubWrappedData } from "@/types/github";

export default function DemoPage() {
  const [data, setData] = useState<GitHubWrappedData | null>(null);

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem("demo-wrapped-data");
      if (cached) {
        setData(JSON.parse(cached) as GitHubWrappedData);
        return;
      }
    } catch {
      // ignore invalid cache
    }
    fetch("/api/github/mannatgupta146?range=2026")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        try {
          sessionStorage.setItem("demo-wrapped-data", JSON.stringify(json));
        } catch {
          // ignore storage quota errors
        }
      })
      .catch(() => {});
  }, []);

  if (!data) {
    return <TerminalLoader username="mannatgupta146" range="2026" />;
  }

  return <WrappedStories data={data} />;
}
