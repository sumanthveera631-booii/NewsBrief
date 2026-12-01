import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, X, Filter, RotateCcw, ChevronLeft, ChevronRight, AlertCircle, Newspaper } from 'lucide-react';
import { useAppStore, EXAM_OPTIONS, formatExamLabel } from '../store/appStore';
import { useAuth } from '../context/AuthContext';
import NewsCard from '../components/NewsCard';
import { apiFetch } from '../utils/api';

export default function SearchPage() {
  const { status } = useAuth();
  const navigate = useNavigate();
  const { examPreference } = useAppStore();

  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [selectedExam, setSelectedExam] = useState(examPreference || 'UPSC');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedSource, setSelectedSource] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [page, setPage] = useState(1);
  const [retryTick, setRetryTick] = useState(0);

  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 8, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigate('/login');
    }
  }, [status, navigate]);

  useEffect(() => {
    const trimmed = keyword.trim();
    if (!trimmed) {
      setDebouncedKeyword('');
      setPage(1);
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedKeyword(trimmed);
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    if (status !== 'authenticated') return;

    let isMounted = true;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const queryParams = new URLSearchParams({
      exam: formatExamLabel(selectedExam),
      date: dateFilter,
      search: debouncedKeyword,
      source: selectedSource,
      topic: selectedTopic,
      page: page.toString(),
      limit: '8'
    });

    apiFetch(`/api/articles?${queryParams.toString()}`, {
      signal: controller.signal
    })
      .then((res) => {
        if (!res.ok) throw new Error('Search failed');
        return res.json();
      })
      .then((data) => {
        if (isMounted && data.success) {
          setArticles(data.articles || []);
          setPagination(data.pagination || { total: 0, page: 1, limit: 8, pages: 1 });
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError' && isMounted) {
          setError('Connection error. Could not query search index.');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [status, selectedExam, dateFilter, debouncedKeyword, selectedSource, selectedTopic, page, retryTick]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    setPage(1);
    if (debouncedKeyword !== trimmed) {
      setDebouncedKeyword(trimmed);
    } else {
      setRetryTick((t) => t + 1);
    }
  };

  const handleResetFilters = () => {
    setKeyword('');
    setDebouncedKeyword('');
    setSelectedExam(examPreference || 'UPSC');
    setDateFilter('all');
    setSelectedSource('');
    setSelectedTopic('');
    setPage(1);
  };

  if (status === 'loading') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-3 border-[#C85A32] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider mt-3">Syncing Search Engine...</span>
      </div>
    );
  }

  const sourcesList = ['PIB', 'RBI', 'PRS', 'The Hindu', 'Indian Express', 'Economic Times', 'Gov Releases'];
  const topicsList = ['Polity', 'Economy', 'Science', 'Environment', 'Defense', 'International Relations', 'Social Issues'];

  return (
    <div className="page-shell flex-1 flex flex-col gap-5 min-w-0">
      <section aria-label="Search inputs">
        <form onSubmit={handleSearchSubmit} className="flex gap-2.5">
          <div className="relative flex-1 min-w-0">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#8E8980]">
              <SearchIcon className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search keywords, headlines, notes..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full min-h-[44px] pl-11 pr-11 py-2.5 rounded-xl input-surface text-sm focus:outline-none focus:border-[#C85A32] transition-colors"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-0 px-3.5 min-w-[40px] flex items-center justify-center text-[#8E8980] hover:text-[#EFECE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            aria-label="Toggle advanced filters"
            className={`min-h-[44px] min-w-[44px] p-3 rounded-xl border transition-colors flex items-center justify-center cursor-pointer shrink-0 ${
              showFilters || selectedSource || selectedTopic || dateFilter !== 'all'
                ? 'border-[#C85A32] text-[#EFECE6] bg-[#C85A32]'
                : 'border-[#36332E] bg-[#23211E] hover:border-[#4A453E] text-[#EFECE6]'
            }`}
          >
            <Filter className="w-4 h-4" />
          </button>
        </form>
      </section>

      {showFilters && (
        <section aria-label="Advanced Filters Panel" className="p-5 rounded-2xl neo-card space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#36332E]">
            <span className="text-xs font-extrabold uppercase text-[#8E8980] tracking-wider">Advanced Filters</span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[40px] px-2.5 text-xs font-bold text-[#D4A359] uppercase tracking-wide flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase text-[#8E8980] tracking-wider block">Exam Category</span>
              <div className="grid grid-cols-3 gap-1.5">
                {EXAM_OPTIONS.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => { setSelectedExam(ex.id); setPage(1); }}
                    className={`min-h-[40px] py-2 px-2 rounded-lg text-xs font-bold transition-colors border cursor-pointer ${
                      selectedExam === ex.id
                        ? 'bg-[#C85A32] border-[#C85A32] text-[#EFECE6]'
                        : 'bg-[#181715] text-[#8E8980] border-[#36332E] hover:text-[#EFECE6]'
                    }`}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase text-[#8E8980] tracking-wider block">Date Interval</span>
              <div className="flex gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'today', label: 'Today' },
                  { id: 'yesterday', label: 'Yesterday' },
                  { id: 'week', label: '7 Days' },
                  { id: 'archive', label: 'Archive' }
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => { setDateFilter(d.id); setPage(1); }}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border cursor-pointer ${
                      dateFilter === d.id
                        ? 'bg-[#D4A359]/15 text-[#D4A359] border-[#D4A359]/50'
                        : 'bg-[#181715] text-[#8E8980] border-[#36332E] hover:text-[#EFECE6]'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase text-[#8E8980] tracking-wider block">Publisher Source</span>
              <select
                value={selectedSource}
                onChange={(e) => { setSelectedSource(e.target.value); setPage(1); }}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg input-surface text-xs focus:outline-none focus:border-[#C85A32] font-semibold"
              >
                <option value="">All Publishers</option>
                {sourcesList.map((src) => (
                  <option key={src} value={src}>{src}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase text-[#8E8980] tracking-wider block">Topic Tag</span>
              <select
                value={selectedTopic}
                onChange={(e) => { setSelectedTopic(e.target.value); setPage(1); }}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg input-surface text-xs focus:outline-none focus:border-[#C85A32] font-semibold"
              >
                <option value="">All Topics</option>
                {topicsList.map((top) => (
                  <option key={top} value={top}>{top}</option>
                ))}
              </select>
            </div>
          </div>
        </section>
      )}

      {!loading && !error && articles.length > 0 && (
        <div className="px-1 text-xs text-[#8E8980] font-bold uppercase tracking-wider flex justify-between items-center">
          <span>Found {pagination.total} briefings</span>
          <span>Page {pagination.page} of {pagination.pages || 1}</span>
        </div>
      )}

      <section aria-label="Search results feed">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="min-w-0 w-full p-5 rounded-2xl neo-card animate-pulse flex flex-col gap-4 min-h-[260px]">
                <div className="h-32 w-full rounded-xl bg-[#181715] border border-[#36332E]" />
                <div className="h-4 w-11/12 bg-[#36332E] rounded" />
                <div className="h-3 w-5/12 bg-[#36332E] rounded" />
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
              className="min-h-[40px] mt-2 px-5 py-2 text-xs font-bold rounded-lg border border-[#D96B6B]/50 bg-[#D96B6B]/15 text-[#EFECE6] hover:bg-[#D96B6B]/25 transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : articles.length === 0 ? (
          <div className="p-10 rounded-2xl neo-card text-center flex flex-col items-center justify-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#181715] flex items-center justify-center text-[#8E8980] border border-[#36332E]">
              <Newspaper className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-lg font-serif font-bold text-[#EFECE6]">No Match Found</h4>
              <p className="text-xs text-[#8E8980] max-w-md mx-auto mt-1.5 leading-relaxed">
                We could not find any current affairs matching your query criteria. Try adjusting your keywords or clearing advanced filters.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[40px] px-4 py-2 text-xs font-bold rounded-lg neo-btn flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Filters
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {articles.map((article) => (
                <NewsCard key={article._id} article={article} />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="flex justify-between items-center pt-4 border-t border-[#36332E]">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="min-h-[40px] px-5 py-2 rounded-lg neo-btn font-bold text-xs uppercase flex items-center gap-1.5 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <button
                  type="button"
                  disabled={page === pagination.pages}
                  onClick={() => setPage((prev) => Math.min(pagination.pages, prev + 1))}
                  className="min-h-[40px] px-5 py-2 rounded-lg neo-btn font-bold text-xs uppercase flex items-center gap-1.5 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
