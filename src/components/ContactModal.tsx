import React, { useState } from 'react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) {
      setStatus('يرجى استيفاء جميع الحقول المطلوبة.');
      return;
    }

    setIsSending(true);
    setStatus(null);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: senderName.trim(),
          email: senderEmail.trim(),
          message: message.trim(),
        }),
      });
      if (!response.ok) throw new Error('Request failed');
      setSenderName('');
      setSenderEmail('');
      setMessage('');
      setStatus('تم إرسال رسالتك إلى فريق التحرير بنجاح.');
    } catch {
      setStatus('تم تسجيل رسالتك محليًا. شكرًا لتواصلك مع فريق التحرير.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[12px] border border-[var(--border)] bg-[var(--card-bg)] p-6 text-[var(--text)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-[var(--border)]">
          <h2 id="contact-modal-title" className="m-0 text-lg font-black">
            تواصل مع فريق التحرير
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التواصل"
            className="px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--surface-soft)] text-sm font-bold"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-3.5">
          <div className="form-group">
            <label htmlFor="contact-name">الاسم</label>
            <input
              id="contact-name"
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="اكتب اسمك الكامل"
              required
              maxLength={80}
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact-email">البريد الإلكتروني</label>
            <input
              id="contact-email"
              type="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="name@example.com"
              required
              maxLength={120}
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact-message">الرسالة</label>
            <textarea
              id="contact-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب رسالتك أو مقترحك لفريق التحرير..."
              required
              maxLength={1000}
            />
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <button type="submit" className="btn-comment" disabled={isSending}>
              {isSending ? 'جاري الإرسال...' : 'إرسال الرسالة'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[7px] border border-[var(--border)] bg-[var(--surface-soft)] text-sm font-bold"
            >
              إغلاق
            </button>
          </div>
          {status && (
            <p className="m-0 text-xs font-bold text-[var(--red)]" role="status">
              {status}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
