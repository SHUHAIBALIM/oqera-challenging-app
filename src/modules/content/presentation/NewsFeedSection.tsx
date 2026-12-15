import { useState } from 'react';
import { Newspaper, Video, Image as ImageIcon } from 'lucide-react';
import type { ChallengeContentItem } from '../domain/ChallengeContentItem';

interface NewsFeedSectionProps {
  items: ChallengeContentItem[];
}

type FeedFilter = 'ALL' | 'NEWS' | 'VIDEO' | 'IMAGE';

function resolveMediaSrc(url: string): string {
  return url.startsWith('/') ? `${import.meta.env.BASE_URL}${url.replace(/^\/+/, '')}` : url;
}

export function NewsFeedSection({ items }: NewsFeedSectionProps) {
  const [filter, setFilter] = useState<FeedFilter>('ALL');

  const feedItems = items.filter(
    (item) =>
      (item.category === 'NEWS' || item.category === 'VIDEO' || item.category === 'IMAGE') &&
      (filter === 'ALL' || item.category === filter)
  );

  return (
    <section id="section-feed" className="app-card" style={{ padding: '18px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          paddingBottom: '12px',
          borderBottom: '1px solid var(--border)',
          marginBottom: '16px',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>News &amp; Media Feed</h2>

        <div className="pill-scroll">
          {(
            [
              { id: 'ALL', label: 'All' },
              { id: 'NEWS', label: 'News' },
              { id: 'VIDEO', label: 'Videos' },
              { id: 'IMAGE', label: 'Photos' },
            ] as { id: FeedFilter; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              className={`btn btn-sm ${filter === t.id ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {feedItems.length === 0 ? (
        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px' }}>
          No feed posts in this category yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '18px' }}>
          {feedItems.map((post, idx) => {
            const Icon =
              post.category === 'VIDEO' ? Video : post.category === 'IMAGE' ? ImageIcon : Newspaper;
            const dateStr = new Date(post.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <article
                key={post.id}
                style={{
                  paddingBottom: idx === feedItems.length - 1 ? 0 : '18px',
                  borderBottom: idx === feedItems.length - 1 ? 'none' : '1px solid var(--border)',
                  display: 'grid',
                  gap: '10px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '11.5px',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      color: 'var(--lime-strong)',
                      background: 'var(--lime-soft)',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 700,
                    }}
                  >
                    <Icon size={12} />
                    {post.category}
                  </span>
                  {post.authorOrSource && <span>{post.authorOrSource}</span>}
                  <span>• {dateStr}</span>
                </div>

                <h3
                  className="editorial-heading"
                  style={{ margin: 0, fontSize: '18px', lineHeight: 1.3 }}
                >
                  {post.title}
                </h3>

                {post.category === 'VIDEO' && post.externalUrl && (
                  <div
                    style={{
                      position: 'relative',
                      paddingBottom: '56.25%',
                      height: 0,
                      overflow: 'hidden',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      background: '#000',
                    }}
                  >
                    <iframe
                      src={post.externalUrl}
                      title={post.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        border: 0,
                      }}
                    />
                  </div>
                )}

                {post.mediaUrl && (
                  <div
                    style={{
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: '1px solid var(--border)',
                      background: 'var(--surface-elevated)',
                    }}
                  >
                    <img
                      src={resolveMediaSrc(post.mediaUrl)}
                      alt={post.title}
                      style={{
                        width: '100%',
                        maxHeight: '340px',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </div>
                )}

                <p style={{ margin: 0, fontSize: '14px', color: 'var(--text)' }}>{post.summary}</p>
                {post.bodyText && (
                  <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-muted)' }}>
                    {post.bodyText}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
