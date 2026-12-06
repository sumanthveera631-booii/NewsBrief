import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, X, Brain, HelpCircle, BookOpen, FileText, Languages, RefreshCcw, Smile, AlertCircle } from 'lucide-react';
import { apiFetch } from '../utils/api';
import BrandLoader from './BrandLoader';

const PROMPTS = [
  { id: 'explain_simply', label: 'Explain Simply', icon: Smile, color: 'text-[#6D9F71] bg-[#6D9F71]/15' },
  { id: 'explain_teacher', label: 'Explain like Teacher', icon: BookOpen, color: 'text-[#C85A32] bg-[#C85A32]/15' },
  { id: 'generate_mcqs', label: 'Generate MCQs', icon: HelpCircle, color: 'text-[#D4A359] bg-[#D4A359]/15' },
  { id: 'create_flashcards', label: 'Create Flashcards', icon: Brain, color: 'text-[#D4A359] bg-[#D4A359]/15' },
  { id: 'create_revision_notes', label: 'Create Revision Notes', icon: FileText, color: 'text-[#C85A32] bg-[#C85A32]/15' },
  { id: 'translate', label: 'Translate (Hindi/Telugu)', icon: Languages, color: 'text-[#D4A359] bg-[#D4A359]/15' },
  { id: 'memory_tricks', label: 'Memory Tricks', icon: Sparkles, color: 'text-[#C85A32] bg-[#C85A32]/15' }
];

export default function AIDrawer({ isOpen, onClose, articleId }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [selectedAction, setSelectedAction] = useState(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    setResult('');
    setError('');
    setSelectedAction(null);
  }, [articleId]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      abortControllerRef.current?.abort();
    }
    return () => {
      document.body.style.overflow = 'unset';
      abortControllerRef.current?.abort();
    };
  }, [isOpen]);

  const handleQuery = async (actionId) => {
    if (!articleId || !actionId) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setSelectedAction(actionId);
    setResult('');
    setError('');

    try {
      const res = await apiFetch('/api/ai/explain', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId, action: actionId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.explanation) {
        setResult(data.explanation);
      } else {
        setError(data.error || 'Failed to generate explanation. Try again.');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setError('Connection error. Failed to connect to AI server.');
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end pointer-events-none">
      <div onClick={onClose} className="fixed inset-0 bg-[#181715]/80 backdrop-blur-xs pointer-events-auto" />

      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="relative w-full md:w-[460px] h-full bg-[#23211E] border-l border-[#36332E] flex flex-col justify-between pointer-events-auto z-10"
      >
        <div className="p-5 border-b border-[#36332E] flex justify-between items-center bg-[#181715]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#D4A359]" />
            <h3 className="font-serif font-bold text-[#EFECE6]">Editorial Study Assistant</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI drawer"
            className="min-h-[40px] min-w-[40px] p-2 rounded-lg bg-[#23211E] border border-[#36332E] hover:border-[#4A453E] text-[#EFECE6] cursor-pointer flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 no-scrollbar">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#8E8980] block mb-1">AI Prompt Actions</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PROMPTS.map((p) => {
                const Icon = p.icon;
                const isSelected = selectedAction === p.id && (result || error);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleQuery(p.id)}
                    disabled={loading}
                    className={`min-h-[44px] p-3 rounded-lg border text-left flex items-center gap-2.5 transition-colors text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                      isSelected
                        ? 'border-[#C85A32] bg-[#C85A32]/15 text-[#EFECE6]'
                        : 'border-[#36332E] bg-[#181715] hover:border-[#4A453E] text-[#EFECE6]'
                    }`}
                  >
                    <span className={`p-1.5 rounded-md shrink-0 ${p.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="leading-tight">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#36332E] min-h-[280px]">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#8E8980] block mb-3">AI Response Output</span>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <BrandLoader size="sm" label="Running model..." />
              </div>
            ) : error ? (
              <div className="p-4 rounded-xl bg-[#181715] border border-[#D96B6B]/40 flex items-start gap-2.5 text-xs text-[#EFECE6]">
                <AlertCircle className="w-4 h-4 text-[#D96B6B] shrink-0 mt-0.5" />
                <p className="leading-relaxed m-0">{error}</p>
              </div>
            ) : result ? (
              <div className="font-serif text-sm text-[#D2CEC6] leading-relaxed space-y-3 whitespace-pre-wrap select-text">
                {result}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-2">
                <Brain className="w-10 h-10 text-[#8E8980]" />
                <p className="text-xs text-[#8E8980] max-w-xs leading-relaxed">
                  Select a prompt category above to analyze the article content and generate a specialized study brief.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-[#181715] border-t border-[#36332E] flex items-center justify-between gap-2">
          <span className="text-[10px] text-[#8E8980] uppercase font-semibold">Ready to test? Open Quiz Mode.</span>
          {selectedAction && (result || error) && (
            <button
              type="button"
              onClick={() => handleQuery(selectedAction)}
              disabled={loading}
              className="min-h-[40px] px-3.5 py-2 rounded-lg neo-btn text-xs font-extrabold uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCcw className="w-3.5 h-3.5" /> {error ? 'Retry' : 'Regenerate'}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
