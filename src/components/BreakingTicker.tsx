import React from 'react';
import { BREAKING_HEADLINES } from '../data/newsData';

interface BreakingTickerProps {
  onSelectBreaking?: () => void;
}

export const BreakingTicker: React.FC<BreakingTickerProps> = ({ onSelectBreaking }) => {
  const repeatedItems = [...BREAKING_HEADLINES, ...BREAKING_HEADLINES];

  return (
    <section id="breaking-bar" aria-label="أخبار عاجلة">
      <div className="breaking-label">
        <span className="pulse-icon" aria-hidden="true" />
        عاجل
      </div>
      <div className="breaking-track">
        <div className="breaking-ticker">
          {repeatedItems.map((headline, index) => (
            <React.Fragment key={`${index}-${headline.slice(0, 14)}`}>
              <button
                type="button"
                className="item bg-transparent border-0 text-white p-0 text-right hover:underline"
                onClick={onSelectBreaking}
              >
                {headline}
              </button>
              <span className="sep" aria-hidden="true">
                ✦
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
};
