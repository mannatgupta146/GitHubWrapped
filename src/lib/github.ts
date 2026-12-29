import type { GitHubWrappedData, LanguageStat, TopRepo } from "@/types/github";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Ruby: "#701516",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface GitHubUserResponse {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}

interface GitHubRepoResponse {
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  html_url: string;
}

interface GitHubEventResponse {
  type: string;
  created_at: string;
  payload?: {
    size?: number;
  };
}

function formatHour(hour: number): string {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

function computeBestStreak(dayKeys: string[]): number {
  if (dayKeys.length === 0) return 0;
  const sorted = Array.from(new Set(dayKeys)).sort();
  let best = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]).getTime();
    const curr = new Date(sorted[i]).getTime();
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

function getCodingVibe(
  topLang: string | undefined,
  totalStars: number,
  publicRepos: number,
  lateNightPct: number
): { vibe: string; description: string; reason: string } {
  if (lateNightPct >= 35) {
    return {
      vibe: "The Night Owl",
      description: "Your best commits happen when the rest of the world sleeps.",
      reason: `${lateNightPct}% of your recent GitHub activity happened between 12 AM and 5 AM.`,
    };
  }
  if (totalStars >= 500) {
    return {
      vibe: "Open Source Legend",
      description: "Your repositories are inspiring developers around the world.",
      reason: `You have earned ${totalStars.toLocaleString()} stars across ${publicRepos} public repositories.`,
    };
  }
  if (publicRepos >= 30) {
    return {
      vibe: "Prolific Builder",
      description: "You ship ideas fast and never stop experimenting.",
      reason: `You maintain ${publicRepos} public repositories on GitHub.`,
    };
  }
  if (topLang === "TypeScript" || topLang === "JavaScript") {
    return {
      vibe: "Web Architect",
      description: "Crafting interactive experiences and modern web apps.",
      reason: `${topLang} is your most-used language across your repositories.`,
    };
  }
  if (topLang === "Python") {
    return {
      vibe: "Automation Wizard",
      description: "Turning complex problems into clean, readable scripts.",
      reason: "Python leads your repository language breakdown.",
    };
  }
  return {
    vibe: "Code Explorer",
    description: "Always learning, building, and pushing commits forward.",
    reason: `Active across ${publicRepos} public repositories.`,
  };
}

export async function fetchGitHubWrapped(
  username: string,
  range: "2026" | "2025" | "all" = "2026"
): Promise<GitHubWrappedData> {
  const cleanUsername = username.trim();
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "GitHubWrapped-App",
  };

  const userRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(cleanUsername)}`,
    { headers, next: { revalidate: 300 } }
  );

  if (userRes.status === 404) {
    throw new Error(`GitHub user "${cleanUsername}" not found.`);
  }
  if (!userRes.ok) {
    throw new Error(`GitHub API error (${userRes.status}). Try again shortly.`);
  }

  const user: GitHubUserResponse = await userRes.json();

  const createdYear = new Date(user.created_at).getFullYear();
  const currentYear = 2026;
  const yearsOnGitHub = Math.max(1, currentYear - createdYear);

  const contribYears: number[] = [];
  if (range === "all") {
    const startYear = Math.max(createdYear, currentYear - 6);
    for (let y = startYear; y <= currentYear; y++) {
      contribYears.push(y);
    }
  } else if (range === "2025") {
    contribYears.push(2025);
  } else {
    contribYears.push(currentYear);
  }

  const [reposRes, eventsRes, ...contribResponses] = await Promise.all([
    fetch(
      `https://api.github.com/users/${encodeURIComponent(cleanUsername)}/repos?per_page=100&sort=updated`,
      { headers, next: { revalidate: 300 } }
    ),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(cleanUsername)}/events/public?per_page=100`,
      { headers, next: { revalidate: 300 } }
    ),
    ...contribYears.map((y) =>
      fetch(
        `https://github.com/users/${encodeURIComponent(cleanUsername)}/contributions?from=${y}-01-01&to=${y}-12-31`,
        {
          headers: { "User-Agent": "GitHubWrapped-App" },
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(4500),
        }
      ).catch(() => null)
    ),
  ]);

  const repos: GitHubRepoResponse[] = reposRes.ok ? await reposRes.json() : [];
  const events: GitHubEventResponse[] = eventsRes.ok
    ? await eventsRes.json()
    : [];
  const contribHtmls = await Promise.all(
    contribResponses.map((r) => (r && r.ok ? r.text() : Promise.resolve("")))
  );
  const contribHtml = contribHtmls.join("\n");

  let totalStars = 0;
  let totalForks = 0;
  const langCounts: Record<string, number> = {};
  let topRepo: TopRepo | null = null;

  for (const repo of repos) {
    totalStars += repo.stargazers_count;
    totalForks += repo.forks_count;
    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] ?? 0) + 1;
    }
    if (!topRepo || repo.stargazers_count > topRepo.stars) {
      topRepo = {
        name: repo.name,
        description: repo.description,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        url: repo.html_url,
      };
    }
  }

  const totalLangRepos = Object.values(langCounts).reduce((a, b) => a + b, 0);
  const topLanguages: LanguageStat[] = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      count,
      percentage:
        totalLangRepos > 0 ? Math.round((count / totalLangRepos) * 100) : 0,
      color: LANGUAGE_COLORS[name] ?? "#8b949e",
    }));

  // Aggregate public events
  let commitsCount = 0;
  let prsCount = 0;
  let issuesCount = 0;
  const monthlyActivity = new Array<number>(12).fill(0);
  const hourCounts = new Array<number>(24).fill(0);
  const weekdayCounts = new Array<number>(7).fill(0);
  const dayKeys: string[] = [];
  let lateNightCount = 0;

  for (const ev of events) {
    if (ev.type === "PushEvent") {
      commitsCount += ev.payload?.size ?? 1;
    } else if (ev.type === "PullRequestEvent") {
      prsCount += 1;
    } else if (ev.type === "IssuesEvent") {
      issuesCount += 1;
    }

    const d = new Date(ev.created_at);
    if (!Number.isNaN(d.getTime())) {
      monthlyActivity[d.getMonth()] += 1;
      const hr = d.getHours();
      hourCounts[hr] += 1;
      if (hr >= 0 && hr < 5) lateNightCount += 1;
      weekdayCounts[d.getDay()] += 1;
      dayKeys.push(d.toISOString().slice(0, 10));
    }
  }

  const activeDaysFromEvents = new Set(dayKeys).size;
  const bestStreakFromEvents = computeBestStreak(dayKeys);

  // Parse full 365-day contribution calendar if available
  let totalContributions = 0;
  for (const html of contribHtmls) {
    const m = html.match(/([\d,]+)\s+contributions?\s+in/i);
    if (m) {
      totalContributions += Number(m[1].replace(/,/g, ""));
    }
  }
  const tooltipCounts = new Map<string, number>();
  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let tipMatch: RegExpExecArray | null;
  while ((tipMatch = tipRegex.exec(contribHtml)) !== null) {
    const id = tipMatch[1];
    const text = tipMatch[2].trim();
    const numMatch = text.match(/^([\d,]+)\s+contribution/i);
    tooltipCounts.set(id, numMatch ? Number(numMatch[1].replace(/,/g, "")) : 0);
  }

  const contribDayKeys: string[] = [];
  const dailyLevels: number[] = [];
  const dailyCounts: number[] = [];
  const dailyDates: string[] = [];
  const contribMonthly = new Array<number>(12).fill(0);
  const cellRegex = /<td\b[^>]*>/g;
  let match: RegExpExecArray | null;
  while ((match = cellRegex.exec(contribHtml)) !== null) {
    const tag = match[0];
    const dateMatch = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
    const levelMatch = tag.match(/data-level="([0-4])"/);
    if (!dateMatch || !levelMatch) continue;
    const idMatch = tag.match(/\bid="([^"]+)"/);
    const dateStr = dateMatch[1];
    const level = Number(levelMatch[1]);
    dailyLevels.push(level);
    dailyCounts.push(idMatch ? (tooltipCounts.get(idMatch[1]) ?? 0) : 0);
    dailyDates.push(dateStr);
    if (level > 0) {
      contribDayKeys.push(dateStr);
      const monthIdx = Number(dateStr.slice(5, 7)) - 1;
      if (monthIdx >= 0 && monthIdx < 12) {
        contribMonthly[monthIdx] += level;
      }
    }
  }

  const activeDays =
    contribDayKeys.length > 0
      ? new Set(contribDayKeys).size
      : activeDaysFromEvents;
  const bestStreak =
    contribDayKeys.length > 0
      ? computeBestStreak(contribDayKeys)
      : bestStreakFromEvents;
  const finalMonthly =
    contribDayKeys.length > 0 ? contribMonthly : monthlyActivity;

  let busiestMonthIdx = 0;
  for (let i = 1; i < 12; i++) {
    if (finalMonthly[i] > finalMonthly[busiestMonthIdx]) {
      busiestMonthIdx = i;
    }
  }

  let peakHour = 14;
  let maxHourCount = -1;
  for (let h = 0; h < 24; h++) {
    if (hourCounts[h] > maxHourCount) {
      maxHourCount = hourCounts[h];
      peakHour = h;
    }
  }

  let busiestWeekdayIdx = 0;
  for (let w = 1; w < 7; w++) {
    if (weekdayCounts[w] > weekdayCounts[busiestWeekdayIdx]) {
      busiestWeekdayIdx = w;
    }
  }

  const lateNightPct =
    events.length > 0 ? Math.round((lateNightCount / events.length) * 100) : 0;

  const { vibe, description, reason } = getCodingVibe(
    topLanguages[0]?.name,
    totalStars,
    user.public_repos,
    lateNightPct
  );

  return {
    rangeLabel: range === "all" ? "All Time" : range,
    username: user.login,
    name: user.name ?? user.login,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    location: user.location,
    company: user.company,
    followers: user.followers,
    following: user.following,
    publicRepos: user.public_repos,
    totalStars,
    totalForks,
    accountCreatedAt: user.created_at,
    yearsOnGitHub,
    topLanguages,
    topRepo,
    codingVibe: vibe,
    vibeDescription: description,
    vibeReason: reason,
    totalContributions:
      totalContributions > 0 ? totalContributions : commitsCount,
    eventsCount: events.length,
    commitsCount,
    prsCount,
    issuesCount,
    activeDays,
    bestStreak,
    busiestMonth: MONTHS[busiestMonthIdx],
    monthlyActivity: finalMonthly,
    dailyLevels: dailyLevels.slice(-364),
    dailyCounts: dailyCounts.slice(-364),
    dailyDates: dailyDates.slice(-364),
    peakHour,
    peakHourLabel: formatHour(peakHour),
    busiestWeekday: WEEKDAYS[busiestWeekdayIdx],
    lateNightPct,
  };
}
