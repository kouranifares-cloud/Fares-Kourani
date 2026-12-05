import React, { useState } from 'react';
import { EDITORIAL_TEAM, MEDIA_COVERAGE, SECONDARY_ARTICLES } from '../data/newsData';
import type { CommentItem, NewsArticle } from '../types/news';
import { CommentsSection } from './CommentsSection';

interface ArticleViewProps {
  article: NewsArticle;
  onSelectArticle: (articleId: string) => void;
  onSelectCategorySection: (category: NewsArticle['navCategory']) => void;
  onGoHome: () => void;
  onSelectTag: (tag: string) => void;
  activeTagFilter: string | null;
  highlightQuery: string;
  comments: CommentItem[];
  isLoadingComments: boolean;
  onAddComment: (name: string, text: string) => Promise<boolean>;
  onLikeComment: (commentId: string) => Promise<void>;
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const cleanQuery = query.trim();
  if (!cleanQuery) return text;
  const escaped = cleanQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="search-result-highlight bg-amber-200/70 dark:bg-amber-500/30 text-inherit px-0.5 rounded">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id ? `https://www.youtube.com/embed/${id}?rel=0` : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        return url;
      }
      const id = parsed.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}?rel=0` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export const ArticleView: React.FC<ArticleViewProps> = ({
  article,
  onSelectArticle,
  onSelectCategorySection,
  onGoHome,
  onSelectTag,
  activeTagFilter,
  highlightQuery,
  comments,
  isLoadingComments,
  onAddComment,
  onLikeComment,
}) => {
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const activeVideoSrc = article.videoUrl || null;
  const youtubeEmbedSrc = activeVideoSrc ? getYouTubeEmbedUrl(activeVideoSrc) : null;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(article.title);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(window.location.href);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = window.location.href;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        textarea.setAttribute('readonly', '');
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      setCopyFeedback('تم نسخ الرابط ✓');
      window.setTimeout(() => setCopyFeedback(null), 2000);
    } catch {
      setCopyFeedback('تعذر النسخ');
      window.setTimeout(() => setCopyFeedback(null), 2500);
    }
  };

  const relatedArticles = SECONDARY_ARTICLES.filter((item) => item.id !== article.id).slice(0, 6);

  return (
    <>
      <nav aria-label="مسار التنقل">
        <ol className="breadcrumb">
          <li>
            <button
              type="button"
              className="bg-transparent border-0 p-0 text-inherit"
              onClick={onGoHome}
            >
              الرئيسية
            </button>
          </li>
          <li className="sep" aria-hidden="true">
            ‹
          </li>
          <li>
            <button
              type="button"
              className="bg-transparent border-0 p-0 text-inherit"
              onClick={() => onSelectCategorySection(article.navCategory)}
            >
              {article.sectionLabel}
            </button>
          </li>
          <li className="sep" aria-hidden="true">
            ‹
          </li>
          <li className="current" aria-current="page">
            {article.title}
          </li>
        </ol>
      </nav>

      <article id="main-article" itemScope itemType="https://schema.org/NewsArticle">
        <div className="article-category" id="article-category">
          <span className="category-dot" aria-hidden="true" />
          {article.sectionLabel}
        </div>

        <h1 className="article-title" itemProp="headline">
          {renderHighlightedText(article.title, highlightQuery)}
        </h1>

        <div className="article-meta">
          <div className="meta-item">
            <span aria-hidden="true">◷</span>
            <time dateTime={article.isoDate} itemProp="datePublished">
              {article.dateLabel} — {article.timeLabel}
            </time>
          </div>
          <div className="meta-item">
            <span aria-hidden="true">✍</span>
            <span itemProp="author">{article.author}</span>
          </div>
          <div className="meta-item">
            <span aria-hidden="true">◫</span>
            <span>وقت القراءة: {article.readingTime}</span>
          </div>

          <div className="share-buttons" aria-label="مشاركة الخبر">
            <a
              className="share-btn fb"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            >
              فيسبوك
            </a>
            <a
              className="share-btn tw"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
            >
              X
            </a>
            <a
              className="share-btn wa"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
            >
              واتساب
            </a>
            <button
              id="btn-copy-link"
              className="share-btn cp"
              type="button"
              onClick={handleCopyLink}
            >
              {copyFeedback ?? 'نسخ الرابط'}
            </button>
          </div>
        </div>

        <figure className="article-hero">
          <img
            src={article.heroImage}
            alt={article.heroAlt}
            width={1280}
            height={720}
            referrerPolicy="no-referrer"
            itemProp="image"
          />
          <figcaption className="hero-caption">{article.heroCaption}</figcaption>
        </figure>

        <section className="article-body" itemProp="articleBody">
          {article.blocks.map((block, index) => {
            if (block.type === 'subheading') {
              return (
                <h3 key={`sub-${index}`}>
                  {renderHighlightedText(block.text, highlightQuery)}
                </h3>
              );
            }
            if (block.type === 'paragraph') {
              return (
                <p key={`p-${index}`}>
                  {renderHighlightedText(block.text, highlightQuery)}
                </p>
              );
            }
            if (block.type === 'list') {
              return (
                <ul className="article-list" key={`list-${index}`}>
                  {block.items.map((item, idx) => (
                    <li key={`li-${idx}`}>
                      {renderHighlightedText(item, highlightQuery)}
                    </li>
                  ))}
                </ul>
              );
            }
            if (block.type === 'image') {
              return (
                <figure className="article-inline-figure" key={`img-${index}`}>
                  <img
                    src={block.src}
                    alt={block.alt}
                    width={1280}
                    height={720}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <figcaption className="hero-caption">{block.caption}</figcaption>
                </figure>
              );
            }
            if (block.type === 'quote') {
              return (
                <blockquote key={`q-${index}`}>
                  <p>{renderHighlightedText(block.text, highlightQuery)}</p>
                  <span className="quote-attr">{block.attribution}</span>
                </blockquote>
              );
            }
            return null;
          })}
        </section>

        {activeVideoSrc && (
          <section className="mt-36" aria-labelledby="video-heading">
            <h2 className="section-heading" id="video-heading">
              <span className="sh-accent" aria-hidden="true" />
              شاهد الفيديو
            </h2>

            <div className="video-wrapper">
              {youtubeEmbedSrc ? (
                <iframe
                  src={youtubeEmbedSrc}
                  title={article.videoLabel || 'فيديو الخبر'}
                  className="border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <video
                  key={activeVideoSrc}
                  src={activeVideoSrc}
                  poster={article.videoPoster || article.heroImage}
                  controls
                  preload="metadata"
                  playsInline
                  aria-label={article.videoLabel || 'فيديو الخبر'}
                >
                  متصفحك لا يدعم تشغيل الفيديو.
                </video>
              )}
            </div>
          </section>
        )}

        <section className="tags-section mt-36" aria-labelledby="tags-heading">
          <h2 className="section-heading" id="tags-heading">
            <span className="sh-accent" aria-hidden="true" />
            الكلمات المفتاحية
          </h2>
          <div className="tags-list">
            {article.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`tag ${activeTagFilter === tag ? 'active' : ''}`}
                onClick={() => onSelectTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>

        <section className="media-coverage" aria-labelledby="media-heading">
          <h2 className="section-heading" id="media-heading">
            <span className="sh-accent" aria-hidden="true" />
            تغطية الخبر في الصحف والقنوات
          </h2>
          <div className="media-grid">
            {MEDIA_COVERAGE.map((item) => (
              <div className="media-card" key={item.id}>
                <div className="media-name">{item.outlet}</div>
                <p className="media-title">{item.headline}</p>
                <span className="media-link">{item.note}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="related-news" aria-labelledby="related-heading">
          <h2 className="section-heading" id="related-heading">
            <span className="sh-accent" aria-hidden="true" />
            أخبار ذات صلة
          </h2>
          <div className="related-grid">
            {relatedArticles.map((rel) => (
              <button
                key={rel.id}
                type="button"
                className="related-card"
                onClick={() => onSelectArticle(rel.id)}
              >
                <img
                  src={rel.heroImage}
                  alt={rel.heroAlt}
                  loading="lazy"
                  width={400}
                  height={225}
                  referrerPolicy="no-referrer"
                />
                <div className="rc-body">
                  <p className="rc-title">{rel.title}</p>
                  <span className="rc-time">{rel.sectionLabel}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <CommentsSection
          comments={comments}
          isLoading={isLoadingComments}
          onAddComment={onAddComment}
          onLikeComment={onLikeComment}
        />

        <section className="team-section" aria-labelledby="team-heading">
          <h2 className="section-heading" id="team-heading">
            <span className="sh-accent" aria-hidden="true" />
            فريق الإعداد والتحرير
          </h2>
          <div className="team-grid">
            {EDITORIAL_TEAM.map((member) => (
              <div className="team-card" key={member.id}>
                <div className="team-avatar" aria-hidden="true">
                  {member.initial}
                </div>
                <div className="team-name">{member.name}</div>
                <div className="team-role">{member.role}</div>
              </div>
            ))}
          </div>
        </section>
      </article>
    </>
  );
};
