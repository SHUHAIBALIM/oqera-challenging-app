import type { ChallengeDTO } from '../application/ChallengeDTO';

interface ChallengeBannerProps {
  activeChallenge: ChallengeDTO;
}

export function ChallengeBanner({ activeChallenge }: ChallengeBannerProps) {
  if (!activeChallenge.posterUrl) return null;

  return (
    <section
      className="app-card"
      style={{
        overflow: 'hidden',
        padding: 0,
        border: '1px solid var(--border)',
      }}
    >
      <img
        src={`${import.meta.env.BASE_URL}${activeChallenge.posterUrl.replace(/^\/+/, '')}`}
        alt={activeChallenge.title}
        style={{
          width: '100%',
          display: 'block',
          objectFit: 'cover',
        }}
      />
    </section>
  );
}
