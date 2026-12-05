import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArticleView } from './components/ArticleView';
import { BreakingTicker } from './components/BreakingTicker';
import { ContactModal } from './components/ContactModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SectionFeed } from './components/SectionFeed';
import { Sidebar } from './components/Sidebar';
import { ALL_ARTICLES, FEATURED_ARTICLE } from './data/newsData';
import type { CommentItem, NavCategory, NewsArticle } from './types/news';

const THEME_STORAGE_KEY = 'news-theme';
const LOCAL_COMMENTS_KEY = 'news-local-comments-v1';

function getArticleSearchableText(article: NewsArticle): string {
  const blocksText = article.blocks
    .map((block) => {
      if (block.type === 'paragraph' || block.type === 'subheading') return block.text;
      if (block.type === 'list') return block.items.join(' ');
      if (block.type === 'quote') return `${block.text} ${block.attribution}`;
      if (block.type === 'image') return block.caption;
      return '';
    })
    .join(' ');
  return `${article.title} ${article.sectionLabel} ${article.navCategory} ${article.summary} ${article.tags.join(' ')} ${blocksText}`.toLocaleLowerCase('ar');
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const [activeCategory, setActiveCategory] = useState<NavCategory>('الرئيسية');
  const [selectedArticleId, setSelectedArticleId] = useState<string>(FEATURED_ARTICLE.id);
  const [viewMode, setViewMode] = useState<'article' | 'section' | 'search' | 'tag'>('article');
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHeaderShrunk, setIsHeaderShrunk] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);

  const currentArticle = useMemo(
    () => ALL_ARTICLES.find((item) => item.id === selectedArticleId) ?? FEATURED_ARTICLE,
    [selectedArticleId]
  );

  // Sync theme to document root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {}
  }, [theme]);

  // Sticky header & reading progress bar
  useEffect(() => {
    const updateScroll = () => {
      setIsHeaderShrunk(window.scrollY > 60);
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
      setReadingProgress(Math.round(pct));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // Mobile menu body lock + Escape key + resize
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsSearchOpen(false);
        setIsContactOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth > 900) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Update document title dynamically
  useEffect(() => {
    if (viewMode === 'article') {
      document.title = `${currentArticle.title} | الخبر في وسائل الإعلام`;
    } else if (viewMode === 'section') {
      document.title = `${activeCategory} | الخبر في وسائل الإعلام`;
    } else if (viewMode === 'tag' && activeTagFilter) {
      document.title = `وسم: ${activeTagFilter} | الخبر في وسائل الإعلام`;
    } else if (viewMode === 'search' && submittedSearchQuery) {
      document.title = `نتائج البحث: ${submittedSearchQuery} | الخبر في وسائل الإعلام`;
    } else {
      document.title = 'الخبر في وسائل الإعلام';
    }
  }, [viewMode, currentArticle, activeCategory, activeTagFilter, submittedSearchQuery]);

  // Load comments from server API with localStorage fallback
  const loadComments = useCallback(async (articleId: string) => {
    setIsLoadingComments(true);
    try {
      const response = await fetch(`/api/comments?articleId=${encodeURIComponent(articleId)}`);
      if (!response.ok) throw new Error('Failed to load');
      const data = await response.json();
      setComments(Array.isArray(data.comments) ? data.comments : []);
    } catch {
      try {
        const raw = localStorage.getItem(LOCAL_COMMENTS_KEY);
        const parsed = raw ? (JSON.parse(raw) as CommentItem[]) : [];
        setComments(parsed.filter((c) => c.articleId === articleId));
      } catch {
        setComments([]);
      }
    } finally {
      setIsLoadingComments(false);
    }
  }, []);

  useEffect(() => {
    loadComments(currentArticle.id);
  }, [currentArticle.id, loadComments]);

  const handleAddComment = async (name: string, text: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId: currentArticle.id,
          name,
          text,
        }),
      });
      if (!response.ok) throw new Error('Failed to save');
      const data = await response.json();
      if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
        return true;
      }
      return false;
    } catch {
      const fallbackComment: CommentItem = {
        id: `local_${Date.now()}`,
        articleId: currentArticle.id,
        name,
        text,
        createdAt: 'الآن',
        likes: 0,
      };
      setComments((prev) => {
        const updated = [fallbackComment, ...prev];
        try {
          const existingRaw = localStorage.getItem(LOCAL_COMMENTS_KEY);
          const existing = existingRaw ? (JSON.parse(existingRaw) as CommentItem[]) : [];
          localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify([fallbackComment, ...existing]));
        } catch {}
        return updated;
      });
      return true;
    }
  };

  const handleLikeComment = async (commentId: string): Promise<void> => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, likes: c.likes + 1 } : c))
    );
    try {
      await fetch(`/api/comments/${encodeURIComponent(commentId)}/like`, {
        method: 'POST',
      });
    } catch {
      // Optimistic state already updated
    }
  };

  const scrollToMainTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setActiveCategory('الرئيسية');
    setSelectedArticleId(FEATURED_ARTICLE.id);
    setViewMode('article');
    setActiveTagFilter(null);
    setSubmittedSearchQuery('');
    scrollToMainTop();
  };

  const handleSelectCategory = (category: NavCategory) => {
    setActiveCategory(category);
    setActiveTagFilter(null);
    setSubmittedSearchQuery('');
    if (category === 'الرئيسية') {
      setSelectedArticleId(FEATURED_ARTICLE.id);
      setViewMode('article');
    } else {
      setViewMode('section');
    }
    scrollToMainTop();
  };

  const handleSelectArticle = (articleId: string) => {
    const found = ALL_ARTICLES.find((a) => a.id === articleId);
    setSelectedArticleId(articleId);
    setViewMode('article');
    if (found) {
      setActiveCategory(found.id === FEATURED_ARTICLE.id ? 'الرئيسية' : found.navCategory);
    }
    setActiveTagFilter(null);
    scrollToMainTop();
  };

  const handleSelectTag = (tag: string) => {
    setActiveTagFilter(tag);
    setViewMode('tag');
    scrollToMainTop();
  };

  const searchResults = useMemo(() => {
    const q = submittedSearchQuery.trim().toLocaleLowerCase('ar');
    if (!q) return [];
    return ALL_ARTICLES.filter((article) => getArticleSearchableText(article).includes(q));
  }, [submittedSearchQuery]);

  const handleSearchQueryChange = (value: string) => {
    setSearchQuery(value);
    if (!value.trim() && viewMode === 'search') {
      setSubmittedSearchQuery('');
      setViewMode('article');
    }
  };

  const handleSearchSubmit = (query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setSubmittedSearchQuery(clean);
    setViewMode('search');
    setIsSearchOpen(true);
    scrollToMainTop();
  };

  const sectionArticles = useMemo(() => {
    if (activeCategory === 'الرئيسية') return ALL_ARTICLES;
    return ALL_ARTICLES.filter((item) => item.navCategory === activeCategory);
  }, [activeCategory]);

  const tagArticles = useMemo(() => {
    if (!activeTagFilter) return [];
    const normalized = activeTagFilter.toLocaleLowerCase('ar');
    return ALL_ARTICLES.filter(
      (item) =>
        item.tags.some((t) => t.toLocaleLowerCase('ar') === normalized) ||
        getArticleSearchableText(item).includes(normalized)
    );
  }, [activeTagFilter]);

  const handleScrollToTeam = () => {
    if (viewMode !== 'article') {
      setSelectedArticleId(FEATURED_ARTICLE.id);
      setViewMode('article');
      setTimeout(() => {
        document.getElementById('team-heading')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById('team-heading')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        انتقل إلى المحتوى
      </a>

      <div
        id="reading-progress"
        role="progressbar"
        aria-label="تقدم القراءة"
        aria-valuenow={readingProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ width: `${readingProgress}%` }}
      />

      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onGoHome={handleGoHome}
        isShrunk={isHeaderShrunk}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        isSearchOpen={isSearchOpen}
        onToggleSearch={() => setIsSearchOpen((prev) => !prev)}
        searchQuery={searchQuery}
        onSearchQueryChange={handleSearchQueryChange}
        onSearchSubmit={handleSearchSubmit}
        searchResultCount={submittedSearchQuery ? searchResults.length : null}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
      />

      <BreakingTicker onSelectBreaking={handleGoHome} />

      <div className="page-wrapper">
        <div className="content-grid">
          <main id="main-content">
            {viewMode === 'article' && (
              <ArticleView
                article={currentArticle}
                onSelectArticle={handleSelectArticle}
                onSelectCategorySection={(cat) => handleSelectCategory(cat)}
                onGoHome={handleGoHome}
                onSelectTag={handleSelectTag}
                activeTagFilter={activeTagFilter}
                highlightQuery={submittedSearchQuery}
                comments={comments}
                isLoadingComments={isLoadingComments}
                onAddComment={handleAddComment}
                onLikeComment={handleLikeComment}
              />
            )}

            {viewMode === 'section' && (
              <SectionFeed
                title={`أخبار قسم: ${activeCategory}`}
                subtitle={`عرض جميع الأخبار والتغطيات المنشورة في قسم ${activeCategory}`}
                articles={sectionArticles}
                onSelectArticle={handleSelectArticle}
                onResetToMain={handleGoHome}
              />
            )}

            {viewMode === 'search' && (
              <SectionFeed
                title={`نتائج البحث عن: «${submittedSearchQuery}»`}
                subtitle={`تم العثور على ${searchResults.length} خبر مطابق لكلمة البحث`}
                articles={searchResults}
                onSelectArticle={handleSelectArticle}
                onResetToMain={handleGoHome}
              />
            )}

            {viewMode === 'tag' && activeTagFilter && (
              <SectionFeed
                title={`أخبار متعلقة بوسم: ${activeTagFilter}`}
                subtitle={`الموضوعات التي تتناول «${activeTagFilter}»`}
                articles={tagArticles}
                onSelectArticle={handleSelectArticle}
                onResetToMain={handleGoHome}
              />
            )}
          </main>

          <Sidebar onSelectArticle={handleSelectArticle} />
        </div>
      </div>

      <Footer
        onGoHome={handleGoHome}
        onScrollToTeam={handleScrollToTeam}
        onOpenContact={() => setIsContactOpen(true)}
      />

      <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />
    </>
  );
}
