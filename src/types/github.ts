export interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface TopRepo {
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  url: string;
}

export interface GitHubWrappedData {
  rangeLabel: string;
  username: string;
  name: string;
  avatarUrl: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  followers: number;
  following: number;
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  accountCreatedAt: string;
  yearsOnGitHub: number;
  topLanguages: LanguageStat[];
  topRepo: TopRepo | null;
  codingVibe: string;
  vibeDescription: string;
  vibeReason: string;
  // Activity & time stats from public events & contribution calendar
  totalContributions: number;
  eventsCount: number;
  commitsCount: number;
  prsCount: number;
  issuesCount: number;
  activeDays: number;
  bestStreak: number;
  busiestMonth: string;
  monthlyActivity: number[];
  dailyLevels: number[];
  dailyCounts?: number[];
  dailyDates?: string[];
  peakHour: number;
  peakHourLabel: string;
  busiestWeekday: string;
  lateNightPct: number;
}
