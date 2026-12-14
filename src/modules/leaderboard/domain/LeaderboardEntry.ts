export interface LeaderboardEntry {
  readonly rank: number;
  readonly label: string;
  readonly subLabel: string;
  readonly totalAmount: number;
  readonly totalQuantity: number;
  readonly contributionsCount: number;
}

export interface LeaderboardSnapshot {
  readonly todayTopContributors: LeaderboardEntry[];
  readonly topUnits: LeaderboardEntry[];
  readonly overallLeaders: LeaderboardEntry[];
}
