import type { ParticipationProps } from '../../participation/domain/Participation';
import type { ILeaderboardCalculator } from '../domain/ILeaderboardCalculator';
import type { LeaderboardEntry, LeaderboardSnapshot } from '../domain/LeaderboardEntry';

interface Bucket {
  label: string;
  subLabel: string;
  totalAmount: number;
  totalQuantity: number;
  contributionsCount: number;
}

function aggregateAndRank(
  items: ParticipationProps[],
  keyFn: (item: ParticipationProps) => string,
  labelFn: (item: ParticipationProps) => { label: string; subLabel: string },
  limit = 100
): LeaderboardEntry[] {
  const map = new Map<string, Bucket>();

  for (const item of items) {
    const key = keyFn(item);
    const meta = labelFn(item);
    const existing = map.get(key) ?? {
      label: meta.label,
      subLabel: meta.subLabel,
      totalAmount: 0,
      totalQuantity: 0,
      contributionsCount: 0,
    };

    existing.totalAmount += item.amount;
    existing.totalQuantity += item.quantity;
    existing.contributionsCount += 1;
    map.set(key, existing);
  }

  return Array.from(map.values())
    .sort((a, b) => b.totalAmount - a.totalAmount || b.totalQuantity - a.totalQuantity)
    .slice(0, limit)
    .map((bucket, idx) => ({
      rank: idx + 1,
      ...bucket,
    }));
}

export class ApprovedParticipationLeaderboardCalculator implements ILeaderboardCalculator {
  public calculate(
    approvedParticipations: ParticipationProps[],
    referenceDate = new Date()
  ): LeaderboardSnapshot {
    const todayPrefix = referenceDate.toISOString().slice(0, 10);
    const todayItems = approvedParticipations.filter((item) =>
      item.createdAt.slice(0, 10) === todayPrefix
    );

    const todayTopContributors = aggregateAndRank(
      todayItems,
      (item) => `${item.participantName.toLowerCase()}::${item.phoneNumber}`,
      (item) => ({
        label: item.participantName,
        subLabel: `${item.location.ward}, ${item.location.locality}`,
      })
    );

    const topUnits = aggregateAndRank(
      approvedParticipations,
      (item) =>
        `${item.location.panchayatOrMunicipality.toLowerCase()}::${item.location.ward.toLowerCase()}::${item.location.locality.toLowerCase()}`,
      (item) => ({
        label: `${item.location.ward} — ${item.location.locality}`,
        subLabel: `${item.location.panchayatOrMunicipality}, ${item.location.district}`,
      })
    );

    const overallLeaders = aggregateAndRank(
      approvedParticipations,
      (item) => `${item.participantName.toLowerCase()}::${item.phoneNumber}`,
      (item) => ({
        label: item.participantName,
        subLabel: `${item.location.ward}, ${item.location.district}`,
      })
    );

    return {
      todayTopContributors,
      topUnits,
      overallLeaders,
    };
  }
}
