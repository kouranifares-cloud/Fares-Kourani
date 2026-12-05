import React from 'react';
import { MOST_READ_ITEMS, NEWS_BRIEF_ITEMS } from '../data/newsData';

interface SidebarProps {
  onSelectArticle: (articleId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onSelectArticle }) => {
  return (
    <aside id="sidebar" aria-label="محتوى إضافي">
      <section className="sidebar-widget">
        <h2 className="widget-title">الأكثر قراءة</h2>
        <ol className="most-read-list">
          {MOST_READ_ITEMS.map((item, idx) => (
            <li className="most-read-item" key={item.id}>
              <span className="mr-num tabular-nums">{idx + 1}</span>
              <button
                type="button"
                className="mr-title bg-transparent border-0 p-0"
                onClick={() => onSelectArticle(item.articleId)}
              >
                {item.title}
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="sidebar-widget">
        <h2 className="widget-title">
          <span className="pulse-icon" aria-hidden="true" />
          موجز الأخبار
        </h2>
        <ul className="breaking-list">
          {NEWS_BRIEF_ITEMS.map((item) => (
            <li className="breaking-item" key={item.id}>
              <button
                type="button"
                className="bi-text w-full bg-transparent border-0 p-0"
                onClick={() => onSelectArticle(item.articleId)}
              >
                {item.title}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
};
