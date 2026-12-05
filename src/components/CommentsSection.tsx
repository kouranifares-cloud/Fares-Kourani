import React, { useState } from 'react';
import type { CommentItem } from '../types/news';

interface CommentsSectionProps {
  comments: CommentItem[];
  isLoading: boolean;
  onAddComment: (name: string, text: string) => Promise<boolean>;
  onLikeComment: (commentId: string) => Promise<void>;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  comments,
  isLoading,
  onAddComment,
  onLikeComment,
}) => {
  const [name, setName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [nameInvalid, setNameInvalid] = useState(false);
  const [textInvalid, setTextInvalid] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedText = commentText.trim();

    if (!trimmedName) {
      setNameInvalid(true);
      setStatusMessage('يرجى كتابة اسمك قبل إرسال التعليق.');
      return;
    }
    if (!trimmedText) {
      setTextInvalid(true);
      setStatusMessage('يرجى كتابة نص التعليق قبل الإرسال.');
      return;
    }

    setNameInvalid(false);
    setTextInvalid(false);
    setIsSubmitting(true);
    setStatusMessage('');

    const ok = await onAddComment(trimmedName, trimmedText);
    setIsSubmitting(false);

    if (ok) {
      setName('');
      setCommentText('');
      setStatusMessage('تم نشر تعليقك وحفظه بنجاح.');
    } else {
      setStatusMessage('حدث خطأ أثناء حفظ التعليق، يرجى المحاولة مرة أخرى.');
    }
  };

  const handleLike = async (commentId: string) => {
    if (likedIds[commentId]) return;
    setLikedIds((prev) => ({ ...prev, [commentId]: true }));
    await onLikeComment(commentId);
  };

  return (
    <section className="comments-section" aria-labelledby="comments-heading">
      <h2 className="section-heading" id="comments-heading">
        <span className="sh-accent" aria-hidden="true" />
        اترك تعليقك
      </h2>

      <div className="comment-form">
        <form id="comment-form" onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="comment-name">الاسم</label>
              <input
                id="comment-name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameInvalid) setNameInvalid(false);
                }}
                placeholder="اكتب اسمك"
                required
                maxLength={60}
                autoComplete="name"
                aria-invalid={nameInvalid}
              />
            </div>
            <div className="form-group">
              <label htmlFor="comment-text">التعليق</label>
              <textarea
                id="comment-text"
                name="comment"
                value={commentText}
                onChange={(e) => {
                  setCommentText(e.target.value);
                  if (textInvalid) setTextInvalid(false);
                }}
                placeholder="شاركنا رأيك..."
                rows={4}
                required
                maxLength={1000}
                aria-invalid={textInvalid}
              />
            </div>
          </div>
          <button
            type="submit"
            className="btn-comment"
            id="btn-submit-comment"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'جاري الإرسال...' : 'إرسال التعليق'}
          </button>
          {statusMessage && (
            <p id="comment-status" role="status" aria-live="polite">
              {statusMessage}
            </p>
          )}
        </form>
      </div>

      <div className="comments-list" id="comments-list">
        {isLoading ? (
          <p className="comments-note">جاري تحميل التعليقات...</p>
        ) : (
          comments.map((comment) => {
            const isLiked = Boolean(likedIds[comment.id]);
            return (
              <div
                className="comment-card"
                key={comment.id}
                aria-label={`تعليق من ${comment.name}`}
              >
                <div className="comment-header">
                  <div className="comment-author-info">
                    <div className="comment-avatar" aria-hidden="true">
                      {comment.name.charAt(0)}
                    </div>
                    <div>
                      <div className="comment-name">{comment.name}</div>
                      <div className="comment-time">{comment.createdAt}</div>
                    </div>
                  </div>
                </div>
                <p className="comment-text">{comment.text}</p>
                <button
                  type="button"
                  className={`btn-like ${isLiked ? 'liked' : ''}`}
                  aria-label="إعجاب بالتعليق"
                  aria-pressed={isLiked}
                  onClick={() => handleLike(comment.id)}
                >
                  إعجاب <span className="like-count tabular-nums">{comment.likes}</span>
                </button>
              </div>
            );
          })
        )}

        <p className="comments-note">
          مساحة التعليقات متاحة للمناقشة المحترمة. تُحفظ التعليقات وتُعرض لجميع القراء بعد الإرسال مباشرة.
        </p>
      </div>
    </section>
  );
};
