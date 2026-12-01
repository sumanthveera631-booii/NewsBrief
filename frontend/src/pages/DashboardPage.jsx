import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, RotateCcw, AlertCircle, Newspaper } from 'lucide-react';
import { useAppStore, EXAM_OPTIONS, formatExamLabel } from '../store/appStore';
import { useAuth } from '../context/AuthContext';
import NewsCard from '../components/NewsCard';
import { apiFetch } from '../utils/api';

function getISTDateStrings() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const todayIST = new Date(now.getTime() + (now.getTimezoneOffset() * 60 * 1000) + istOffset);

  const yesterdayIST = new Date(todayIST);
  yesterdayIST.setDate(todayIST.getDate() - 1);

  const format = (dateObj) => dateObj.toISOString().split('T')[0];

  return {
    today: format(todayIST),
    yesterday: format(yesterdayIST)
  };
}

export default function DashboardPage() {
  const { status, user, update } = useAuth();
  const navigate = useNavigate();

  const { examPreference, setExamPreference, setUserProfile, setBookmarks } = useAppStore();

  const [articles, setArticles] = useState([]);
  const [dateFilter, setDateFilter] = useState('today');
  const [selectedDate, setSelectedDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [retryTick, setRetryTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigate('/login');
    }
  }, [status, navigate]);

  useEffect(() => {
    if (status === 'authenticated' && user) {
      setUserProfile(user);
      setBookmarks(user.bookmarks || []);
    }
  }, [status, user, setUserProfile, setBookmarks]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setDebouncedSearch('');
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (status !== 'authenticated') return;

    if (dateFilter === 'previous' && !selectedDate) {
      setArticles([]);
      setLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    const controller = new AbortController();
    const { signal } = controller;

    const params = {
      exam: formatExamLabel(examPreference),
      search: debouncedSearch
    };

    const dates = getISTDateStrings();

    if (dateFilter === 'today') {
      params.date = dates.today;
    } else if (dateFilter === 'yesterday') {
      params.date = dates.yesterday;
    } else if (dateFilter === 'previous' && selectedDate) {
      params.date = selectedDate;
    }

    const queryParams = new URLSearchParams(params);

    apiFetch(`/api/articles?${queryParams.toString()}`, { signal })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch articles');
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setArticles(data.articles || []);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError' && isMounted) {
          setError('Could not load briefings. Check your internet connection.');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [status, examPreference, dateFilter, selectedDate, debouncedSearch, retryTick]);

  const handleExamChange = async (pref) => {
    setExamPreference(pref);
    update({ examPreference: pref });
    try {
      await apiFetch('/api/user/preference', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examPreference: pref }),
      });
    } catch (err) {
      console.error('Failed to save preferences:', err);
    }
  };

  useEffect(() => {
    if (examPreference) {
      const body = document.body;
      body.classList.remove('theme-upsc', 'theme-banking', 'theme-ssc');
      body.classList.add(`theme-${examPreference.toLowerCase()}`);
    }
  }, [examPreference]);

  if (status === 'loading') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-[#C85A32] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider mt-3">Syncing...</span>
      </div>
    );
  }

  if (status === 'unauthenticated') return null;

  const activeExamLabel = formatExamLabel(examPreference);

  return (
    <div className="page-shell flex flex-col gap-5 min-w-0">
      <section aria-label="Exam Selection Switcher">
        <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#23211E] rounded-xl border border-[#36332E]">
          {EXAM_OPTIONS.map((tab) => {
            const isActive = examPreference === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleExamChange(tab.id)}
                className={`min-h-[40px] px-2 py-2.5 text-xs font-extrabold uppercase rounded-lg transition-colors duration-150 border cursor-pointer ${
                  isActive
                    ? 'bg-[#C85A32] border-[#C85A32] text-[#EFECE6]'
                    : 'border-transparent text-[#8E8980] hover:text-[#EFECE6] hover:bg-[#181715]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Date Filters" className="flex flex-wrap items-center gap-2">
        {[
          { id: 'today', label: 'Today' },
          { id: 'yesterday', label: 'Yesterday' },
          { id: 'previous', label: 'Previous News' }
        ].map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setDateFilter(d.id);
              if (d.id !== 'previous') setSelectedDate('');
            }}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors border cursor-pointer ${
              dateFilter === d.id
                ? 'bg-[#D4A359]/15 text-[#D4A359] border-[#D4A359]/50'
                : 'bg-[#23211E] text-[#8E8980] border-[#36332E] hover:text-[#EFECE6]'
            }`}
          >
            {d.label}
          </button>
        ))}
        {dateFilter === 'previous' && (
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="min-h-[40px] px-3.5 py-2 rounded-lg input-surface text-sm focus:outline-none focus:border-[#C85A32]"
          />
        )}
      </section>

      <section aria-label="Search briefs">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#8E8980]">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search news, topics, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[44px] pl-11 pr-11 py-2.5 rounded-xl input-surface text-sm focus:outline-none focus:border-[#C85A32] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 px-4 min-w-[40px] flex items-center justify-center text-[#8E8980] hover:text-[#EFECE6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      <section aria-label="Current Affairs Feed">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="min-w-0 w-full p-5 rounded-2xl neo-card animate-pulse flex flex-col gap-4 min-h-[300px]">
                <div className="h-36 w-full rounded-xl bg-[#181715] border border-[#36332E]" />
                <div className="flex justify-between items-center">
                  <div className="h-3 w-24 bg-[#36332E] rounded" />
                  <div className="h-5 w-28 bg-[#36332E] rounded" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-11/12 bg-[#36332E] rounded" />
                  <div className="h-4 w-8/12 bg-[#36332E] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 rounded-2xl neo-card border border-[#D96B6B]/40 text-center flex flex-col items-center gap-3">
            <AlertCircle className="w-8 h-8 text-[#D96B6B]" />
            <p className="text-sm font-semibold text-[#EFECE6]">{error}</p>
            <button
              type="button"
              onClick={() => setRetryTick((t) => t + 1)}
              className="min-h-[40px] mt-2 px-5 py-2 text-xs font-bold rounded-lg border border-[#D96B6B]/50 bg-[#D96B6B]/15 hover:bg-[#D96B6B]/25 text-[#EFECE6] transition-colors cursor-pointer"
            >
              Retry Request
            </button>
          </div>
        ) : articles.length === 0 ? (
          <div className="p-10 rounded-2xl neo-card text-center flex flex-col items-center justify-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#181715] flex items-center justify-center text-[#8E8980] border border-[#36332E]">
              <Newspaper className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-lg font-serif font-bold text-[#EFECE6]">No Briefings Available</h4>
              <p className="text-xs text-[#8E8980] max-w-md mx-auto mt-1.5 leading-relaxed">
                {dateFilter === 'previous' && !selectedDate
                  ? 'Choose a previous date above to load archived briefings in IST.'
                  : debouncedSearch
                    ? `No matches found for "${debouncedSearch}" under ${activeExamLabel}.`
                    : `We are preparing the latest ${activeExamLabel} briefings. Check back shortly!`}
              </p>
            </div>
            {(searchQuery || (dateFilter === 'previous' && !selectedDate)) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDateFilter('today');
                  setSelectedDate('');
                }}
                className="min-h-[40px] px-4 py-2 text-xs font-bold rounded-lg neo-btn flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((article) => (
              <NewsCard key={article._id} article={article} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
