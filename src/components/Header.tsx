import React, { useEffect, useRef } from 'react';
import { NAV_CATEGORIES } from '../data/newsData';
import type { NavCategory } from '../types/news';

interface HeaderProps {
  activeCategory: NavCategory;
  onSelectCategory: (category: NavCategory) => void;
  onGoHome: () => void;
  isShrunk: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isSearchOpen: boolean;
  onToggleSearch: () => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSearchSubmit: (query: string) => void;
  searchResultCount: number | null;
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeCategory,
  onSelectCategory,
  onGoHome,
  isShrunk,
  theme,
  onToggleTheme,
  isSearchOpen,
  onToggleSearch,
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  searchResultCount,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
}) => {
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const formattedDate = (() => {
    const now = new Date('2026-12-02T12:00:00+02:00');
    try {
      return now.toLocaleDateString('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        calendar: 'gregory',
      });
    } catch {
      return 'الأربعاء، 2 ديسمبر 2026';
    }
  })();

  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isSearchOpen]);

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  return (
    <>
      <div
        id="nav-overlay"
        className={`nav-overlay ${isMobileMenuOpen ? 'show' : ''}`}
        aria-hidden={!isMobileMenuOpen}
        onClick={onCloseMobileMenu}
      />

      <header id="site-header" className={isShrunk ? 'shrunk' : ''}>
        <div className="header-inner">
          <a
            href="#main-content"
            className="header-brand"
            aria-label="الصفحة الرئيسية — الخبر في وسائل الإعلام"
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
              onCloseMobileMenu();
            }}
          >
            <img
              src="/assets/logo.png"
              alt="شعار الخبر في وسائل الإعلام"
              className="header-logo"
              width={48}
              height={48}
            />
            <div className="header-site-name">
              <span>الخبر في وسائل الإعلام</span>
              <em aria-hidden="true" />
            </div>
          </a>

          <nav
            id="main-nav"
            className={isMobileMenuOpen ? 'open' : ''}
            aria-label="التصنيفات الرئيسية"
          >
            <ul className="nav-list">
              {NAV_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <li key={category}>
                    <button
                      type="button"
                      className={isActive ? 'active' : ''}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        onSelectCategory(category);
                        onCloseMobileMenu();
                      }}
                    >
                      {category}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="header-meta">
            <span id="header-date" className="header-date">
              {formattedDate}
            </span>

            <button
              id="theme-toggle"
              className="btn-theme"
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
              aria-pressed={theme === 'dark'}
              title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            >
              {theme === 'dark' ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
                </svg>
              )}
            </button>

            <button
              id="btn-search"
              className="btn-search"
              type="button"
              onClick={onToggleSearch}
              aria-label="البحث عن الأخبار"
              aria-expanded={isSearchOpen}
              aria-controls="search-panel"
              title="البحث في الأخبار"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>

            <button
              id="btn-hamburger"
              className="btn-hamburger"
              type="button"
              onClick={onToggleMobileMenu}
              aria-label={isMobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="main-nav"
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {isSearchOpen && (
        <div id="search-panel" className="show">
          <form id="site-search-form" role="search" onSubmit={handleSearchFormSubmit}>
            <label htmlFor="site-search-input">ابحث في الأخبار</label>
            <input
              ref={searchInputRef}
              id="site-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="اكتب كلمة للبحث في العناوين والمحتوى..."
              autoComplete="off"
            />
            <button type="submit">بحث</button>
          </form>
          {searchResultCount !== null && (
            <p id="search-message" role="status" aria-live="polite">
              {searchResultCount > 0
                ? `تم العثور على ${searchResultCount} نتيجة مطابقة لكلمة «${searchQuery}».`
                : `لم يتم العثور على نتائج مطابقة لكلمة «${searchQuery}». جرّب كلمة أخرى.`}
            </p>
          )}
        </div>
      )}
    </>
  );
};
