import type { GitHubWrappedData, LanguageStat, TopRepo } from "./github";

export type YearbookAspectRatio = "16:9" | "9:16" | "4:5" | "1:1";

export interface YearbookChapterInfo {
  id: number;
  title: string;
  subtitle: string;
  startSec: number;
  endSec: number;
}

export interface YearbookData {
  username: string;
  name: string;
  avatarUrl: string;
  rangeLabel: string;
  yearsOnGitHub: number;
  totalContributions: number;
  commitsCount: number;
  activeDays: number;
  bestStreak: number;
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  followers: number;
  prsCount: number;
  issuesCount: number;
  topLanguages: LanguageStat[];
  topRepo: TopRepo | null;
  busiestMonth: string;
  busiestWeekday: string;
  peakHour: number;
  peakHourLabel: string;
  lateNightPct: number;
  dailyLevels: number[];
  monthlyActivity: number[];
}

export function toYearbookData(data: GitHubWrappedData): YearbookData {
  return {
    username: data.username,
    name: data.name,
    avatarUrl: data.avatarUrl,
    rangeLabel: data.rangeLabel,
    yearsOnGitHub: data.yearsOnGitHub,
    totalContributions: data.totalContributions,
    commitsCount: data.commitsCount,
    activeDays: data.activeDays,
    bestStreak: data.bestStreak,
    publicRepos: data.publicRepos,
    totalStars: data.totalStars,
    totalForks: data.totalForks,
    followers: data.followers,
    prsCount: data.prsCount,
    issuesCount: data.issuesCount,
    topLanguages: data.topLanguages,
    topRepo: data.topRepo,
    busiestMonth: data.busiestMonth,
    busiestWeekday: data.busiestWeekday,
    peakHour: data.peakHour,
    peakHourLabel: data.peakHourLabel,
    lateNightPct: data.lateNightPct,
    dailyLevels: data.dailyLevels,
    monthlyActivity: data.monthlyActivity,
  };
}
