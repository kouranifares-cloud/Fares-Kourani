import React from 'react';

interface FooterProps {
  onGoHome: () => void;
  onScrollToTeam: () => void;
  onOpenContact: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onGoHome,
  onScrollToTeam,
  onOpenContact,
}) => {
  return (
    <footer id="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img
            src="/assets/logo.png"
            alt="شعار الخبر في وسائل الإعلام"
            className="footer-logo"
            width={42}
            height={42}
            loading="lazy"
          />
          <span className="footer-site-name">الخبر في وسائل الإعلام</span>
        </div>

        <nav aria-label="روابط التذييل">
          <ul className="footer-links">
            <li>
              <button type="button" onClick={onGoHome}>
                الرئيسية
              </button>
            </li>
            <li>
              <button type="button" onClick={onScrollToTeam}>
                فريق التحرير
              </button>
            </li>
            <li>
              <button type="button" onClick={onOpenContact}>
                اتصل بنا
              </button>
            </li>
          </ul>
        </nav>

        <p className="footer-copy">
          جميع الحقوق محفوظة © <span id="footer-year">2026</span> — الخبر في وسائل الإعلام
        </p>
      </div>
    </footer>
  );
};
