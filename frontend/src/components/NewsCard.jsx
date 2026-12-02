import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Share2, Calendar, Sparkles } from 'lucide-react';
import { useAppStore, formatExamLabel } from '../store/appStore';
import { apiFetch } from '../utils/api';

export default function NewsCard({ article, onBookmarkToggle }) {
  const navigate = useNavigate();
  const { bookmarkedIds, toggleBookmark, examPreference } = useAppStore();
  const [bookmarking, setBookmarking] = useState(false);
  const [savingRevision, setSavingRevision] = useState(false);
  const [revisionScheduled, setRevisionScheduled] = useState(false);
  const [shareText, setShareText] = useState('Share');

  const isBookmarked = bookmarkedIds.includes(article._id);

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (bookmarking) return;
    setBookmarking(true);
    try {
      const res = await apiFetch('/api/user/bookmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: article._id }),
      });
      if (res.ok) {
        toggleBookmark(article._id);
        if (onBookmarkToggle) onBookmarkToggle(article._id);
      }
    } catch (err) {
      console.error('Error bookmarking:', err);
    } finally {
      setBookmarking(false);
    }
  };

  const handleSaveRevision = async (e) => {
    e.stopPropagation();
    if (revisionScheduled) return;
    setSavingRevision(true);
    try {
      const res = await apiFetch('/api/revision/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: article._id, intervalDays: 1 }),
      });
      if (res.ok) {
        setRevisionScheduled(true);
      }
    } catch (err) {
      console.error('Error scheduling revision:', err);
    } finally {
      setSavingRevision(false);
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/article/${article._id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: 'Check out this exam briefing on NewsBrief:',
          url: shareUrl
        });
      } catch (err) {
        if (err?.name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      }
    } else if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShareText('Copied!');
        setTimeout(() => setShareText('Share'), 2000);
      } catch {
        // Ignore clipboard permission errors
      }
    }
  };

  const handleCardClick = () => {
    navigate(`/article/${article._id}`);
  };

  const handleAIExplain = (e) => {
    e.stopPropagation();
    navigate(`/article/${article._id}?ai=true`);
  };

  const activeExam = formatExamLabel(examPreference);
  const activeMetrics = article.examMetrics?.[activeExam];
  const impScore = activeMetrics?.imp ?? article.imp ?? article.importanceScore;
  const probScore = activeMetrics?.prob ?? article.prob ?? article.examProbabilityScore;

  const importanceColor =
    impScore >= 80
      ? 'text-[#C85A32] bg-[#C85A32]/15 border-[#C85A32]/40'
      : 'text-[#D4A359] bg-[#D4A359]/15 border-[#D4A359]/40';

  const probColor =
    probScore >= 85
      ? 'text-[#6D9F71] bg-[#6D9F71]/15 border-[#6D9F71]/40'
      : 'text-[#D2CEC6] bg-[#181715] border-[#36332E]';

  const isRealSummary = (text) => {
    if (typeof text !== 'string') return false;
    const trimmed = text.trim();
    if (!trimmed) return false;
    const lower = trimmed.toLowerCase();
    return !lower.includes('unavailable due to quota limits') && !lower.includes('exhausted their quotas');
  };

  const validBullets = Array.isArray(article.bulletPoints)
    ? article.bulletPoints.filter(isRealSummary)
    : [];
  const valid100w = [article.wordSummary, article.summaries?.oneHundredWord, article.summary100w].find(isRealSummary);
  const valid15s = [article.summaries?.fifteenSecond, article.summary15s].find(isRealSummary);

  const previewText = validBullets.length
    ? validBullets.join(' ')
    : valid100w || valid15s || 'Open briefing to read and generate 15-sec bullets, 100-word summary & deep dive.';
  const previewLabel = validBullets.length
    ? 'Bullet summary'
    : valid100w
    ? '100-word summary'
    : valid15s
    ? '15-second summary'
    : 'Exam brief';

  return (
    <article
      onClick={handleCardClick}
      className="min-w-0 h-full w-full rounded-2xl bg-[#23211E] border border-[#36332E] hover:border-[#524C44] transition-colors duration-150 cursor-pointer flex flex-col justify-between"
    >
      {article.imageUrl ? (
        <div className="w-full h-44 relative bg-[#181715] rounded-t-2xl overflow-hidden shrink-0 border-b border-[#36332E]">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=800';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181715]/85 to-transparent" />
          <span className="absolute bottom-3 left-3 rounded-md bg-[#181715]/90 border border-[#36332E] px-2.5 py-1 text-[10px] font-sans font-bold uppercase tracking-[0.14em] text-[#EFECE6]">
            {article.source}
          </span>
        </div>
      ) : (
        <div className="w-full h-36 bg-[#181715] rounded-t-2xl border-b border-[#36332E] flex items-center justify-center text-[#8E8980] text-xs font-sans uppercase tracking-[0.18em] shrink-0">
          {article.source || 'Editorial Brief'}
        </div>
      )}

      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-sans text-[#8E8980] font-semibold uppercase tracking-wider">
              {new Date(article.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className={`px-2.5 py-1 rounded-md text-[10px] font-sans font-extrabold uppercase border whitespace-nowrap shrink-0 ${importanceColor}`}>
                IMP {impScore}
              </span>
              <span className={`px-2.5 py-1 rounded-md text-[10px] font-sans font-extrabold uppercase border whitespace-nowrap shrink-0 ${probColor}`}>
                PROB {probScore}%
              </span>
            </div>
          </div>

          <h3 className="text-lg font-serif font-bold text-[#EFECE6] leading-snug line-clamp-2 min-h-[3.1rem] mb-2.5 hover:text-[#C85A32] transition-colors">
            {article.title}
          </h3>
          <p className="text-sm font-serif text-[#D2CEC6] leading-relaxed line-clamp-3 mb-3">
            {previewText}
          </p>
          <div className="flex items-center gap-2 flex-wrap font-sans">
            <span className="text-[11px] text-[#C85A32] font-bold uppercase tracking-wider">
              {activeExam}
            </span>
            <span className="text-[11px] text-[#8E8980]">•</span>
            <span className="text-[11px] text-[#8E8980] font-semibold uppercase tracking-wider">
              {previewLabel}
            </span>
            <span className="text-[11px] text-[#8E8980]">•</span>
            <span className="text-[11px] text-[#D4A359] font-bold uppercase tracking-wider">
              3 MIN READ
            </span>
          </div>
        </div>

        <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#36332E] mt-auto">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBookmark}
              disabled={bookmarking}
              className={`min-h-[40px] min-w-[40px] p-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center shrink-0 ${
                isBookmarked
                  ? 'border-[#D4A359] text-[#D4A359] bg-[#D4A359]/15'
                  : 'border-[#36332E] bg-[#181715] text-[#8E8980] hover:text-[#EFECE6]'
              }`}
              title="Bookmark"
              aria-label="Bookmark article"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleSaveRevision}
              disabled={savingRevision}
              className={`min-h-[40px] min-w-[40px] p-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center shrink-0 ${
                revisionScheduled
                  ? 'border-[#6D9F71] text-[#6D9F71] bg-[#6D9F71]/15'
                  : 'border-[#36332E] bg-[#181715] text-[#8E8980] hover:text-[#EFECE6]'
              }`}
              title={revisionScheduled ? 'Scheduled for Revision' : 'Schedule Revision'}
              aria-label="Schedule revision"
            >
              <Calendar className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="min-h-[40px] min-w-[40px] p-2 rounded-lg border border-[#36332E] bg-[#181715] text-[#8E8980] hover:text-[#EFECE6] transition-colors cursor-pointer flex items-center justify-center shrink-0"
              title={shareText}
              aria-label="Share article"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAIExplain}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#C85A32]/50 bg-[#C85A32]/15 text-[11px] font-sans font-extrabold uppercase text-[#EFECE6] flex items-center gap-1.5 hover:bg-[#C85A32] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4A359]" /> AI Explain
          </button>
        </div>
      </div>
    </article>
  );
}
