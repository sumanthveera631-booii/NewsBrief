import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, Calendar, Zap, Flame } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export default function RightPanel() {
  const { user, status } = useAuth();
  const navigate = useNavigate();
  const [revisions, setRevisions] = useState([]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    let isMounted = true;
    const controller = new AbortController();

    const fetchRevisions = async () => {
      try {
        const res = await apiFetch('/api/revision', { signal: controller.signal });
        const data = await res.json();
        if (isMounted && data.success) {
          setRevisions((data.daily || []).slice(0, 3));
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
        }
      }
    };
    fetchRevisions();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [status]);

  const xp = user?.xp || 0;
  const streak = user?.currentStreak || 0;

  return (
    <aside className="hidden xl:flex flex-col gap-5 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] shrink-0 overflow-y-auto no-scrollbar">
      <div className="neo-card p-5">
        <h3 className="font-sans font-extrabold text-sm text-[#EFECE6] mb-4 flex items-center gap-2 uppercase tracking-wider">
          <Target className="w-4 h-4 text-[#D4A359]" />
          Daily Progress
        </h3>

        <div className="bg-[#181715] rounded-xl p-4 border border-[#36332E] flex items-center justify-between mb-3">
          <div>
            <div className="text-[10px] uppercase font-bold text-[#8E8980] mb-1">Current Streak</div>
            <div className="text-xl font-black text-[#EFECE6] flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#D4A359]" />
              {streak} Days
            </div>
          </div>
          <div className="w-10 h-10 rounded-full border border-[#D4A359]/40 flex items-center justify-center bg-[#D4A359]/15 text-sm">
            🔥
          </div>
        </div>

        <div className="bg-[#181715] rounded-xl p-4 border border-[#36332E] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-[#8E8980] mb-1">Total XP</div>
            <div className="text-xl font-black text-[#EFECE6] flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#C85A32]" />
              {xp}
            </div>
          </div>
        </div>
      </div>

      <div className="neo-card p-5 flex-1">
        <h3 className="font-sans font-extrabold text-sm text-[#EFECE6] mb-4 flex items-center gap-2 uppercase tracking-wider">
          <Calendar className="w-4 h-4 text-[#C85A32]" />
          Due Today
        </h3>

        {revisions.length === 0 ? (
          <div className="h-32 flex flex-col items-center justify-center text-center p-4 border border-[#36332E] border-dashed rounded-xl">
            <span className="text-2xl mb-2">🎉</span>
            <span className="text-sm font-bold text-[#8E8980]">All caught up!</span>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {revisions.map((rev) => (
              <button
                key={rev._id}
                type="button"
                onClick={() => rev.articleId?._id && navigate(`/article/${rev.articleId._id}`)}
                className="w-full text-left p-3.5 min-h-[40px] bg-[#181715] rounded-xl border border-[#36332E] hover:border-[#4A453E] transition-colors cursor-pointer"
              >
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#D4A359]/15 text-[#D4A359] border border-[#D4A359]/40 mb-2 inline-block">
                  Revision
                </span>
                <p className="text-xs font-serif font-semibold text-[#EFECE6] line-clamp-2">
                  {rev.articleId?.title || 'Article'}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
