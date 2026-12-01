import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, AlertCircle, ArrowRight, BookmarkCheck, BookOpen } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export default function RevisionPage() {
  const { status, user, update } = useAuth();
  const navigate = useNavigate();
  const { setUserProfile, addXp } = useAppStore();

  const [activeTab, setActiveTab] = useState('daily');
  const [revisionData, setRevisionData] = useState({ daily: [], weekly: [], monthly: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completingId, setCompletingId] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigate('/login');
    }
  }, [status, navigate]);

  const loadRevisionQueue = () => {
    if (status !== 'authenticated') return;
    setLoading(true);
    setError(null);

    apiFetch('/api/revision')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load revision items');
        return res.json();
      })
      .then((data) => {
        if (data.success) {
          setRevisionData({
            daily: data.daily || [],
            weekly: data.weekly || [],
            monthly: data.monthly || []
          });
        }
      })
      .catch(() => {
        setError('Could not sync spaced repetition queue.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadRevisionQueue();
  }, [status]);

  const handleMarkComplete = async (revisionId) => {
    setCompletingId(revisionId);
    try {
      const res = await apiFetch('/api/revision/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revisionId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRevisionData((prev) => {
          const updated = { ...prev };
          Object.keys(updated).forEach((tab) => {
            updated[tab] = updated[tab].filter((item) => item._id !== revisionId);
          });
          return updated;
        });

        addXp(5);
        if (user) {
          setUserProfile({
            ...user,
            xp: data.userXp
          });
        }
        await update();
      }
    } catch (err) {
      console.error('Failed to log completion:', err);
    } finally {
      setCompletingId(null);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-3 border-[#C85A32] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider mt-3">Syncing Spaced Repetition...</span>
      </div>
    );
  }

  const activeList = revisionData[activeTab] || [];

  return (
    <div className="page-shell flex-1 flex flex-col gap-5 min-w-0">
      <section aria-label="Header Summary" className="flex items-center gap-3.5 neo-card p-5">
        <div className="w-12 h-12 rounded-xl bg-[#C85A32]/15 border border-[#C85A32]/40 flex items-center justify-center text-[#C85A32] shrink-0">
          <Calendar className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-serif font-bold text-[#EFECE6] leading-none">Spaced Repetition Queue</h2>
          <p className="text-xs text-[#8E8980] font-medium mt-1.5">AI schedules articles for recall to optimize your memory locks.</p>
        </div>
      </section>

      <section aria-label="Revision schedule selectors">
        <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#23211E] rounded-xl border border-[#36332E]">
          {[
            { id: 'daily', label: 'Daily', count: revisionData.daily.length },
            { id: 'weekly', label: 'Weekly', count: revisionData.weekly.length },
            { id: 'monthly', label: 'Monthly', count: revisionData.monthly.length }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] px-2 py-2 text-xs font-extrabold uppercase rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-[#C85A32] text-[#EFECE6]'
                    : 'text-[#8E8980] hover:text-[#EFECE6] hover:bg-[#181715]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                    isActive ? 'bg-[#181715]/30 text-[#EFECE6]' : 'bg-[#181715] text-[#D2CEC6]'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Revision cards list">
        {error ? (
          <div className="p-8 rounded-2xl neo-card border border-[#D96B6B]/40 text-center flex flex-col items-center gap-3">
            <AlertCircle className="w-8 h-8 text-[#D96B6B]" />
            <p className="text-sm font-semibold text-[#EFECE6]">{error}</p>
            <button
              type="button"
              onClick={loadRevisionQueue}
              className="min-h-[40px] mt-2 px-5 py-2 text-xs font-bold rounded-lg border border-[#D96B6B]/50 bg-[#D96B6B]/15 text-[#EFECE6] hover:bg-[#D96B6B]/25 transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : activeList.length === 0 ? (
          <div className="p-10 rounded-2xl neo-card text-center flex flex-col items-center justify-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#181715] flex items-center justify-center border border-[#36332E]">
              <BookmarkCheck className="w-7 h-7 text-[#6D9F71]" />
            </div>
            <div>
              <h4 className="text-lg font-serif font-bold text-[#EFECE6]">All Caught Up!</h4>
              <p className="text-xs text-[#8E8980] max-w-md mx-auto mt-1.5 leading-relaxed">
                No pending study briefings in your {activeTab} revision pool. Read briefings and select &quot;Schedule Revision&quot; to populate this queue.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="min-h-[40px] px-6 py-2.5 rounded-lg neo-btn-accent text-xs font-extrabold uppercase cursor-pointer"
            >
              Find Briefings
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeList.map((item) => (
              <div
                key={item._id}
                className="min-w-0 h-full p-5 rounded-2xl neo-card text-left flex flex-col justify-between gap-4"
              >
                <div className="flex flex-wrap justify-between items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-[#D4A359] font-bold block mb-1.5">
                      Scheduled: {new Date(item.scheduledDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                    <h4
                      onClick={() => item.articleId?._id && navigate(`/article/${item.articleId._id}`)}
                      className="text-base font-serif font-bold text-[#EFECE6] leading-snug hover:text-[#C85A32] transition-colors cursor-pointer line-clamp-2"
                    >
                      {item.articleId?.title || 'Unknown Briefing'}
                    </h4>
                  </div>

                  <div className="shrink-0 flex items-center gap-1 bg-[#181715] px-2.5 py-1 rounded-md border border-[#36332E] text-[10px] font-bold text-[#8E8980]">
                    <BookOpen className="w-3 h-3" /> {item.articleId?.source || 'Brief'}
                  </div>
                </div>

                <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#36332E] mt-auto">
                  <button
                    type="button"
                    disabled={!item.articleId?._id}
                    onClick={() => item.articleId?._id && navigate(`/article/${item.articleId._id}`)}
                    className="min-h-[40px] px-2 text-xs font-extrabold text-[#8E8980] hover:text-[#EFECE6] uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                  >
                    Read Briefing <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMarkComplete(item._id)}
                    disabled={completingId === item._id}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#6D9F71]/50 bg-[#6D9F71]/15 text-xs font-extrabold uppercase text-[#6D9F71] flex items-center gap-1.5 hover:bg-[#6D9F71]/25 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {completingId === item._id ? 'Saving...' : 'Mark Done (+5 XP)'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
