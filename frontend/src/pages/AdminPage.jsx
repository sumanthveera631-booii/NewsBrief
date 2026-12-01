import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Database, Cpu, Activity, RefreshCw, Terminal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export default function AdminPage() {
  const { status, user } = useAuth();
  const navigate = useNavigate();

  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [pipelineLoading, setPipelineLoading] = useState(false);
  const [pipelineLog, setPipelineLog] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigate('/login');
    }
  }, [status, navigate]);

  const fetchMetrics = () => {
    if (status !== 'authenticated') return;
    setLoading(true);
    setError(null);

    apiFetch('/api/admin/metrics')
      .then((res) => {
        if (res.status === 403) {
          throw new Error('Forbidden. You do not have permission to access the admin panel.');
        }
        if (!res.ok) throw new Error('Failed to load metrics');
        return res.json();
      })
      .then((data) => {
        if (data.success) {
          setMetrics(data.metrics);
        }
      })
      .catch((err) => {
        setError(err.message || 'Error collecting statistics');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMetrics();
  }, [status]);

  const handleRunPipeline = async () => {
    setPipelineLoading(true);
    setPipelineLog('Initializing daily current affairs RSS feed pipeline...\nFetching XML endpoints...\n');
    try {
      const res = await apiFetch('/api/admin/scrape-now', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPipelineLog((prev) => prev + `Pipeline command accepted. ${data.message}\n`);
        fetchMetrics();
      } else {
        setPipelineLog((prev) => prev + `Pipeline execution failed: ${data.error || 'Unknown error'}\n`);
      }
    } catch (err) {
      setPipelineLog((prev) => prev + `Connection failure triggering pipeline: ${err.message}\n`);
    } finally {
      setPipelineLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[#181715] flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#C85A32] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider mt-3">Loading System Metrics...</span>
      </div>
    );
  }

  if (!isAdmin && user) {
    return (
      <div className="min-h-screen bg-[#181715] flex flex-col items-center justify-center p-6">
        <div className="w-full sm:w-[440px] p-8 rounded-2xl neo-card border border-[#D96B6B]/40 text-center flex flex-col items-center gap-4">
          <ShieldAlert className="w-12 h-12 text-[#D96B6B]" />
          <h3 className="text-xl font-serif font-bold text-[#EFECE6]">Access Forbidden</h3>
          <p className="text-sm text-[#8E8980]">
            This route is protected. Only the registered administrator can access the administrative parameters.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="min-h-[40px] px-5 py-2 rounded-lg neo-btn text-xs font-bold cursor-pointer"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#181715] text-[#D2CEC6] flex flex-col pb-20 select-text overflow-x-hidden">
      <header className="w-full px-4 sm:px-6 lg:px-10 py-3.5 glass-panel border-b flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#C85A32] flex items-center justify-center">
            <Activity className="w-5 h-5 text-[#EFECE6]" />
          </div>
          <span className="font-serif font-bold text-base tracking-tight text-[#EFECE6]">
            Admin<span className="text-[#C85A32]">Panel</span>
          </span>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={fetchMetrics}
          className="min-h-[40px] min-w-[40px] p-2 rounded-lg neo-btn cursor-pointer disabled:opacity-50 flex items-center justify-center"
          title="Refresh Metrics"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      <main className="page-shell space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-[#D96B6B]/15 border border-[#D96B6B]/40 text-xs text-[#EFECE6] flex items-center gap-2 font-semibold">
            <ShieldAlert className="w-4 h-4 text-[#D96B6B] shrink-0" /> {error}
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
          {[
            { label: 'Total Users', val: metrics?.totalUsers || 0, icon: Database, color: 'text-[#C85A32]' },
            { label: 'Total Articles', val: metrics?.totalArticles || 0, icon: Cpu, color: 'text-[#6D9F71]' },
            { label: 'Quiz Attempts', val: metrics?.totalAttempts || 0, icon: Terminal, color: 'text-[#D4A359]' },
            { label: 'MongoDB Health', val: metrics?.mongoState || 'N/A', icon: Activity, color: 'text-[#D4A359]' }
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <div key={idx} className="h-full p-5 rounded-2xl neo-card text-left flex flex-col justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#8E8980] block mb-2">{card.label}</span>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-[#EFECE6] font-mono leading-none">{card.val}</span>
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>
              </div>
            );
          })}
        </section>

        <section className="p-5 rounded-2xl neo-card flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#8E8980] block">Gemini API Consumption (Estimated)</span>
            <div className="text-sm text-[#D2CEC6]">
              Tokens consumed: <span className="font-bold font-mono text-[#D4A359]">{metrics?.geminiTokens || 0} tokens</span>
            </div>
          </div>
          <div className="px-4 py-2.5 bg-[#6D9F71]/15 border border-[#6D9F71]/40 rounded-lg flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <span className="text-xs font-bold text-[#6D9F71]">Est. Cost:</span>
            <span className="text-sm font-black text-[#EFECE6] font-mono">${metrics?.geminiCost || 0} USD</span>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="h-full p-6 rounded-2xl neo-card space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-base font-serif font-bold text-[#EFECE6] border-b border-[#36332E] pb-2.5">
                Feed Ingest & AI Pipeline
              </h4>
              <p className="text-xs text-[#8E8980] leading-normal">
                Trigger feed generation parsing, deduplication, AI enrichment, MCQ creation, and Resend digests.
              </p>
              <button
                type="button"
                onClick={handleRunPipeline}
                disabled={pipelineLoading}
                className="w-full min-h-[44px] py-3 neo-btn-accent text-xs font-extrabold uppercase rounded-lg cursor-pointer disabled:opacity-60"
              >
                {pipelineLoading ? 'Running Pipeline...' : 'Run Daily Ingest Pipeline'}
              </button>
            </div>

            {pipelineLog && (
              <div className="p-3.5 bg-[#181715] rounded-lg border border-[#36332E] text-[11px] font-mono text-[#6D9F71] overflow-x-auto leading-relaxed max-h-[180px] overflow-y-auto whitespace-pre-wrap">
                {pipelineLog}
              </div>
            )}
          </section>

          <section className="h-full p-6 rounded-2xl neo-card space-y-4 flex flex-col justify-between">
            <div>
              <h4 className="text-base font-serif font-bold text-[#EFECE6] border-b border-[#36332E] pb-2.5">
                Failed Article Logs
              </h4>
              <div className="space-y-3 mt-4">
                {!metrics?.failedArticles || metrics?.failedArticles?.length === 0 ? (
                  <div className="text-center py-6 text-xs text-[#8E8980]">No failed feeds logged. System running smooth.</div>
                ) : (
                  metrics?.failedArticles?.map((fail) => (
                    <div key={fail.id} className="p-3 bg-[#181715] rounded-lg border border-[#D96B6B]/40 flex items-start gap-2.5">
                      <ShieldAlert className="w-4 h-4 text-[#D96B6B] shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <span className="font-extrabold text-[#EFECE6] block">{fail.source}</span>
                        <p className="text-[#8E8980] mt-0.5 leading-normal">{fail.reason}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="text-[10px] text-[#8E8980] uppercase font-semibold text-right pt-2 border-t border-[#36332E]">
              Logs refresh automatically on run
            </div>
          </section>
        </div>

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="min-h-[40px] px-6 py-2 rounded-lg neo-btn text-xs font-bold cursor-pointer"
          >
            Back to User Dashboard
          </button>
        </div>
      </main>
    </div>
  );
}
