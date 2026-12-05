import React from 'react';
import type { NewsArticle } from '../types/news';

interface SectionFeedProps {
  title: string;
  subtitle?: string;
  articles: NewsArticle[];
  onSelectArticle: (articleId: string) => void;
  onResetToMain: () => void;
}

export const SectionFeed: React.FC<SectionFeedProps> = ({
  title,
  subtitle,
  articles,
  onSelectArticle,
  onResetToMain,
}) => {
  return (
    <section aria-labelledby="section-feed-heading">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="article-category mb-0">
          <span className="category-dot" aria-hidden="true" />
          {title}
        </div>
        <button
          type="button"
          onClick={onResetToMain}
          className="tag cursor-pointer font-bold"
        >
          العودة إلى الخبر الرئيسي
        </button>
      </div>

      <h1 className="article-title" id="section-feed-heading">
        {title}
      </h1>

      {subtitle && (
        <p className="editorial-note mb-6">
          {subtitle}
        </p>
      )}

      {articles.length === 0 ? (
        <div className="comment-form text-center">
          <p className="m-0 font-bold text-[var(--text)]">
            لا توجد أخبار مطابقة في هذا التصنيف أو البحث حاليًا.
          </p>
          <button
            type="button"
            className="btn-comment mt-4"
            onClick={onResetToMain}
          >
            عرض الخبر الرئيسي
          </button>
        </div>
      ) : (
        <div className="related-grid">
          {articles.map((item) => (
            <button
              key={item.id}
              type="button"
              className="related-card"
              onClick={() => onSelectArticle(item.id)}
            >
              <img
                src={item.heroImage}
                alt={item.heroAlt}
                loading="lazy"
                width={400}
                height={225}
                referrerPolicy="no-referrer"
              />
              <div className="rc-body">
                <p className="rc-title">{item.title}</p>
                <p className="m-0 mb-3 text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2 text-right">
                  {item.summary}
                </p>
                <span className="rc-time">
                  {item.sectionLabel} · {item.dateLabel}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
