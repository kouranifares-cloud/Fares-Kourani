export type NavCategory =
  | 'الرئيسية'
  | 'سياسة'
  | 'حوادث'
  | 'اقتصاد'
  | 'عربي ودولي'
  | 'رياضة'
  | 'منوعات';

export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'image'; src: string; alt: string; caption: string }
  | { type: 'quote'; text: string; attribution: string };

export interface NewsArticle {
  id: string;
  slug: string;
  sectionLabel: string;
  navCategory: Exclude<NavCategory, 'الرئيسية'>;
  title: string;
  summary: string;
  dateLabel: string;
  timeLabel: string;
  isoDate: string;
  author: string;
  readingTime: string;
  heroImage: string;
  heroAlt: string;
  heroCaption: string;
  blocks: ArticleBlock[];
  videoUrl?: string;
  videoPoster?: string;
  videoLabel?: string;
  tags: string[];
}

export interface MediaCoverageItem {
  id: string;
  outlet: string;
  headline: string;
  note: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  initial: string;
}

export interface CommentItem {
  id: string;
  articleId: string;
  name: string;
  text: string;
  createdAt: string;
  likes: number;
}

export interface SidebarLinkItem {
  id: string;
  title: string;
  articleId: string;
}
