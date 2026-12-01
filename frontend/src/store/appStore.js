import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const EXAM_OPTIONS = [
  { id: 'UPSC', label: 'UPSC' },
  { id: 'BANKING', label: 'Banking' },
  { id: 'SSC', label: 'SSC CGL' }
];

export function toUserExamPreference(value) {
  if (!value) return 'UPSC';
  const normalized = String(value).trim().toLowerCase().replace(/[\s_-]+/g, ' ');
  if (normalized === 'banking') return 'BANKING';
  if (normalized === 'ssc' || normalized === 'ssc cgl') return 'SSC';
  return 'UPSC';
}

export function formatExamLabel(value) {
  const canonical = toUserExamPreference(value);
  return EXAM_OPTIONS.find((opt) => opt.id === canonical)?.label || 'UPSC';
}

export const useAppStore = create(
  persist(
    (set) => ({
      examPreference: 'UPSC', // Default fallback
      setExamPreference: (exam) => {
        const normalized = toUserExamPreference(exam);
        set((state) => (state.examPreference === normalized ? state : { examPreference: normalized }));
      },
      
      userProfile: null,
      setUserProfile: (profile) => set({ userProfile: profile }),
      
      bookmarkedIds: [],
      setBookmarks: (ids) => set({ bookmarkedIds: ids }),
      toggleBookmark: (id) => set((state) => ({
        bookmarkedIds: state.bookmarkedIds.includes(id)
          ? state.bookmarkedIds.filter(bId => bId !== id)
          : [...state.bookmarkedIds, id]
      })),

      // Theme UI toggles
      focusMode: false,
      setFocusMode: (val) => set({ focusMode: val }),

      // Local gamification state (syncs with backend on load)
      addXp: (amount) => set((state) => ({
        userProfile: state.userProfile 
          ? { ...state.userProfile, xp: (state.userProfile.xp || 0) + amount }
          : null
      }))
    }),
    {
      name: 'newsbrief-storage',
      partialize: (state) => ({ 
        examPreference: state.examPreference,
        bookmarkedIds: state.bookmarkedIds,
        focusMode: state.focusMode
      })
    }
  )
);
