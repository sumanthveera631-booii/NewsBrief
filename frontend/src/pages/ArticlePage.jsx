import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Sparkles, AlertCircle, ZoomIn, ZoomOut, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useAuth } from '../context/AuthContext';
import AIDrawer from '../components/AIDrawer';
import { apiFetch } from '../utils/api';

function isRealSummaryText(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return (
    !lower.includes('unavailable due to quota limits') &&
    !lower.includes('exhausted their quotas') &&
    lower !== 'deep dive unavailable.'
  );
}

function hasGeneratedSummaries(article) {
  if (!article) return false;
  const has15s =
    (Array.isArray(article.bulletPoints) && article.bulletPoints.some(isRealSummaryText)) ||
    isRealSummaryText(article.summary15s) ||
    isRealSummaryText(article.summaries?.fifteenSecond);
  const has100w =
    isRealSummaryText(article.wordSummary) ||
    isRealSummaryText(article.summary100w) ||
    isRealSummaryText(article.summaries?.oneHundredWord);
  const hasDeep =
    isRealSummaryText(article.deepDive) ||
    isRealSummaryText(article.summaryDeepDive) ||
    isRealSummaryText(article.summaries?.deepDive);
  return has15s && has100w && hasDeep;
}

export default function ArticlePage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const { status } = useAuth();
  const { bookmarkedIds, toggleBookmark } = useAppStore();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingSummaries, setGeneratingSummaries] = useState(false);
  const [summaryNotice, setSummaryNotice] = useState('');
  const [error, setError] = useState(null);
  const [bookmarking, setBookmarking] = useState(false);

  const [summaryMode, setSummaryMode] = useState('15s');
  const [fontSize, setFontSize] = useState(18);
  const [focusMode, setFocusMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [activeQuizIndex, setActiveQuizIndex] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState(null);
  const [showQuizAnswer, setShowQuizAnswer] = useState(false);

  const articleRef = useRef(null);
  const summaryRequestedForIdRef = useRef(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigate('/login');
    }
  }, [status, navigate]);

  useEffect(() => {
    if (status !== 'authenticated' || !id) return;

    let isMounted = true;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setSummaryNotice('');

    apiFetch(`/api/articles/${id}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Briefing not found');
        return res.json();
      })
      .then(async (data) => {
        if (!isMounted || !data.article) return;

        setArticle(data.article);
        setLoading(false);

        if (searchParams.get('ai') === 'true') {
          setIsAiOpen(true);
        }

        if (!hasGeneratedSummaries(data.article) && summaryRequestedForIdRef.current !== data.article._id) {
          summaryRequestedForIdRef.current = data.article._id;
          setGeneratingSummaries(true);

          try {
            const genRes = await apiFetch(`/api/articles/${id}/generate-summary`, {
              method: 'POST',
              signal: controller.signal
            });
            const genData = await genRes.json();
            if (!isMounted) return;

            if (genData.article) {
              setArticle(genData.article);
            }
            if (genData.aiUnavailable) {
              setSummaryNotice(genData.error || 'AI enrichment temporarily unavailable. Showing raw article text.');
            }
          } catch (genErr) {
            if (genErr.name !== 'AbortError' && isMounted) {
              setSummaryNotice('Could not generate AI summary right now. Showing full article text.');
            }
          } finally {
            if (isMounted) setGeneratingSummaries(false);
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError' && isMounted) {
          setError(err.message || 'Error loading briefing');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [status, id, searchParams]);

  useEffect(() => {
    const handleScroll = () => {
      if (!articleRef.current) return;
      const element = articleRef.current;
      const totalHeight = element.clientHeight - window.innerHeight;
      const windowScroll = window.scrollY;
      if (totalHeight > 0) {
        setScrollProgress(Math.min(100, (windowScroll / totalHeight) * 100));
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article, loading]);

  const handleBookmarkToggle = async () => {
    if (!article || bookmarking) return;
    setBookmarking(true);
    try {
      const res = await apiFetch('/api/user/bookmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: article._id }),
      });
      if (res.ok) {
        toggleBookmark(article._id);
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    } finally {
      setBookmarking(false);
    }
  };

  const isBookmarked = article ? bookmarkedIds.includes(article._id) : false;

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[#181715] text-[#EFECE6] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-[#C85A32] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider">Opening Reader...</span>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-[#181715] text-[#EFECE6] flex items-center justify-center p-6">
        <div className="w-full sm:w-[440px] p-8 rounded-2xl neo-card border border-[#D96B6B]/40 text-center flex flex-col items-center gap-4">
          <AlertCircle className="w-10 h-10 text-[#D96B6B]" />
          <h3 className="text-lg font-serif font-bold text-[#EFECE6]">Failed to Load Briefing</h3>
          <p className="text-sm text-[#8E8980]">{error || 'Briefing details could not be retrieved.'}</p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="min-h-[40px] px-5 py-2 rounded-lg neo-btn text-xs font-bold cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const hasQuiz = Boolean(article.quiz?.length);

  return (
    <div ref={articleRef} className="min-h-screen w-full bg-[#181715] text-[#D2CEC6] pb-28 selection:bg-[#C85A32]/30 overflow-x-hidden">
      <div className="fixed top-0 left-0 right-0 h-1 z-50 bg-[#23211E]">
        <div className="h-full bg-[#C85A32] transition-all duration-100" style={{ width: `${scrollProgress}%` }} />
      </div>

      <header className="sticky top-0 z-40 w-full px-4 sm:px-6 lg:px-10 py-3 glass-panel border-b flex items-center justify-between">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/dashboard'))}
          aria-label="Go back"
          className="min-h-[40px] min-w-[40px] p-2 rounded-lg neo-btn flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFocusMode(!focusMode)}
            className={`min-h-[40px] min-w-[40px] p-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-center ${
              focusMode
                ? 'border-[#C85A32] text-[#C85A32] bg-[#C85A32]/15'
                : 'border-[#36332E] bg-[#23211E] text-[#8E8980] hover:text-[#EFECE6]'
            }`}
            title="Focus Mode"
          >
            {focusMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setFontSize((prev) => Math.max(14, prev - 2))}
            className="min-h-[40px] min-w-[40px] p-2 rounded-lg neo-btn flex items-center justify-center cursor-pointer"
            title="Decrease Text"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setFontSize((prev) => Math.min(26, prev + 2))}
            className="min-h-[40px] min-w-[40px] p-2 rounded-lg neo-btn flex items-center justify-center cursor-pointer"
            title="Increase Text"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={bookmarking}
            onClick={handleBookmarkToggle}
            aria-label="Toggle bookmark"
            className={`min-h-[40px] min-w-[40px] p-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center ${
              isBookmarked
                ? 'border-[#D4A359] text-[#D4A359] bg-[#D4A359]/15'
                : 'border-[#36332E] bg-[#23211E] text-[#8E8980] hover:text-[#EFECE6]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </header>

      <div className="w-full px-4 sm:px-6 lg:px-10 pt-8">
        <div className={`w-full grid grid-cols-1 gap-8 ${hasQuiz && !focusMode ? 'xl:grid-cols-12' : ''}`}>
          <div className={hasQuiz && !focusMode ? 'xl:col-span-7 min-w-0' : 'w-full min-w-0'}>
            {!focusMode && (
              <div className="mb-8">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs font-bold text-[#8E8980] uppercase tracking-widest">
                  <span>{article.source}</span>
                  <span>{new Date(article.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#EFECE6] leading-tight mb-4 select-text">
                  {article.title}
                </h1>

                <div className="flex flex-wrap gap-2 mb-6">
                  <span className="px-3 py-1 rounded-md text-xs font-extrabold uppercase bg-[#D4A359]/15 border border-[#D4A359]/40 text-[#D4A359] whitespace-nowrap">
                    IMP {article.importanceScore} / 100
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-extrabold uppercase bg-[#6D9F71]/15 border border-[#6D9F71]/40 text-[#6D9F71] whitespace-nowrap">
                    PROB {article.examProbabilityScore}%
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#23211E] rounded-xl border border-[#36332E]">
                  {[
                    { id: '15s', label: '15-Sec Bullets' },
                    { id: '100w', label: '100-Word Summary' },
                    { id: 'deep', label: 'Deep Dive' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSummaryMode(mode.id)}
                      className={`min-h-[40px] px-2 py-2 text-xs font-extrabold uppercase rounded-lg transition-colors cursor-pointer ${
                        summaryMode === mode.id
                          ? 'bg-[#C85A32] text-[#EFECE6]'
                          : 'text-[#8E8980] hover:text-[#EFECE6] hover:bg-[#181715]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-6 sm:p-8 rounded-2xl neo-card select-text">
              {generatingSummaries ? (
                <div className="space-y-4 animate-pulse" aria-label="Generating AI summaries">
                  <div className="text-xs font-sans font-bold uppercase tracking-wider text-[#D4A359]">
                    Generating 15-sec bullets, 100-word summary &amp; deep dive...
                  </div>
                  <div className="h-4 w-11/12 bg-[#36332E] rounded" />
                  <div className="h-4 w-full bg-[#36332E] rounded" />
                  <div className="h-4 w-9/12 bg-[#36332E] rounded" />
                  <div className="h-4 w-10/12 bg-[#36332E] rounded" />
                </div>
              ) : (
                <div className="serif-article text-[#D2CEC6]" style={{ fontSize: `${fontSize}px` }}>
                  {summaryNotice && (
                    <div className="mb-5 px-4 py-3 rounded-xl bg-[#181715] border border-[#36332E] text-xs font-sans text-[#D4A359]">
                      {summaryNotice}
                    </div>
                  )}

                  {summaryMode === '15s' && (
                    <div className="space-y-4">
                      {article.bulletPoints?.filter(isRealSummaryText).length ? (
                        article.bulletPoints.filter(isRealSummaryText).map((bullet, idx) => (
                          <div key={idx} className="flex gap-3 items-start">
                            <span className="w-2 h-2 rounded-full bg-[#C85A32] shrink-0 mt-3" />
                            <p className="m-0 leading-relaxed text-[#D2CEC6]">{bullet}</p>
                          </div>
                        ))
                      ) : isRealSummaryText(article.summary15s) ? (
                        article.summary15s.split('\n').map((bullet, idx) => (
                          <div key={idx} className="flex gap-3 items-start">
                            <span className="w-2 h-2 rounded-full bg-[#C85A32] shrink-0 mt-3" />
                            <p className="m-0 leading-relaxed text-[#D2CEC6]">{bullet.replace(/^-\s*/, '')}</p>
                          </div>
                        ))
                      ) : (
                        <p className="m-0 leading-relaxed text-[#D2CEC6] whitespace-pre-line">{article.content}</p>
                      )}
                    </div>
                  )}

                  {summaryMode === '100w' && (
                    <p className="leading-relaxed text-[#D2CEC6] m-0 whitespace-pre-line">
                      {[article.wordSummary, article.summaries?.oneHundredWord, article.summary100w].find(isRealSummaryText) || article.content}
                    </p>
                  )}

                  {summaryMode === 'deep' && (
                    <div
                      className="leading-relaxed text-[#D2CEC6] whitespace-pre-line"
                      dangerouslySetInnerHTML={{
                        __html:
                          [article.deepDive, article.summaries?.deepDive, article.summaryDeepDive].find(isRealSummaryText) ||
                          article.content
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {hasQuiz && !focusMode && (
            <section className="xl:col-span-5 min-w-0">
              <div className="rounded-2xl neo-card p-6 sticky top-24">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-[#EFECE6]">Practice Quiz</h2>
                    <p className="text-xs text-[#8E8980] mt-1">Test your understanding of this briefing.</p>
                  </div>
                  <span className="text-xs uppercase font-bold tracking-widest text-[#D4A359]">
                    {activeQuizIndex + 1} / {article.quiz.length}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="text-sm font-serif font-semibold text-[#EFECE6] leading-relaxed">
                    {article.quiz[activeQuizIndex].question}
                  </div>

                  <div className="grid gap-2.5">
                    {article.quiz[activeQuizIndex].options.map((option, idx) => {
                      const correctText = String(article.quiz[activeQuizIndex].correctAnswer || '').trim().toLowerCase();
                      const resolvedCorrectIdx = article.quiz[activeQuizIndex].options.findIndex(
                        (opt) => opt.trim().toLowerCase() === correctText
                      );
                      const isCorrect = showQuizAnswer && idx === resolvedCorrectIdx;
                      const isWrongSelected = showQuizAnswer && selectedQuizOption === idx && !isCorrect;

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={showQuizAnswer}
                          onClick={() => {
                            setSelectedQuizOption(idx);
                            setShowQuizAnswer(true);
                          }}
                          className={`w-full min-h-[44px] text-left rounded-lg border px-4 py-3 text-sm transition-colors cursor-pointer ${
                            isCorrect
                              ? 'border-[#6D9F71] bg-[#6D9F71]/15 text-[#6D9F71]'
                              : isWrongSelected
                              ? 'border-[#D96B6B] bg-[#D96B6B]/15 text-[#D96B6B]'
                              : 'border-[#36332E] bg-[#181715] text-[#D2CEC6] hover:border-[#4A453E]'
                          }`}
                        >
                          <span className="font-bold text-[#EFECE6]">{String.fromCharCode(65 + idx)}.</span> {option}
                        </button>
                      );
                    })}
                  </div>

                  {showQuizAnswer && (() => {
                    const correctText = String(article.quiz[activeQuizIndex].correctAnswer || '').trim().toLowerCase();
                    const resolvedIdx = article.quiz[activeQuizIndex].options.findIndex(
                      (opt) => opt.trim().toLowerCase() === correctText
                    );
                    return (
                      <div className="rounded-xl bg-[#181715] border border-[#36332E] p-4">
                        <p className="text-xs uppercase tracking-wider text-[#6D9F71] font-bold">Correct answer</p>
                        <p className="text-sm text-[#EFECE6] mt-1.5 font-semibold">
                          {resolvedIdx >= 0
                            ? `${String.fromCharCode(65 + resolvedIdx)}. ${article.quiz[activeQuizIndex].options[resolvedIdx]}`
                            : article.quiz[activeQuizIndex].correctAnswer}
                        </p>
                        <p className="text-xs text-[#D2CEC6] mt-2.5 leading-relaxed">
                          {article.quiz[activeQuizIndex].explanation}
                        </p>
                      </div>
                    );
                  })()}

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      disabled={activeQuizIndex === 0}
                      onClick={() => {
                        setActiveQuizIndex((prev) => Math.max(0, prev - 1));
                        setSelectedQuizOption(null);
                        setShowQuizAnswer(false);
                      }}
                      className="min-h-[40px] px-4 py-2 rounded-lg neo-btn text-xs uppercase font-bold tracking-wider disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIndex = activeQuizIndex === article.quiz.length - 1 ? 0 : activeQuizIndex + 1;
                        setActiveQuizIndex(nextIndex);
                        setSelectedQuizOption(null);
                        setShowQuizAnswer(false);
                      }}
                      className="min-h-[40px] px-4 py-2 rounded-lg border border-[#C85A32]/60 text-xs uppercase font-bold tracking-wider text-[#EFECE6] bg-[#C85A32]/20 hover:bg-[#C85A32] transition-colors cursor-pointer"
                    >
                      {activeQuizIndex === article.quiz.length - 1 ? 'Restart Quiz' : 'Next Question'}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => setIsAiOpen(true)}
          className="w-14 h-14 rounded-full bg-[#C85A32] border border-[#36332E] text-[#EFECE6] flex items-center justify-center hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          title="Open AI Panel"
        >
          <Sparkles className="w-6 h-6 text-[#D4A359]" />
        </button>
      </div>

      <AIDrawer isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} articleId={article._id} />
    </div>
  );
}
