import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Flame, Award, CheckCircle, HelpCircle, Trophy, LogOut, Sparkles } from 'lucide-react';
import { formatExamLabel } from '../store/appStore';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export default function ProfilePage({ defaultTab = 'bookmarks' }) {
  const { status, signOut } = useAuth();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigate('/login');
    }
  }, [status, navigate]);

  const loadProfile = () => {
    if (status !== 'authenticated') return;
    setLoading(true);

    apiFetch('/api/user/profile')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load profile');
        return res.json();
      })
      .then((data) => {
        setProfileData(data);
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadProfile();
  }, [status]);

  if (status === 'loading' || loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-3 border-[#C85A32] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider mt-3">Syncing Profile Details...</span>
      </div>
    );
  }

  const { user: userData, quizAttempts = [], revisionStats = { pending: 0, completed: 0 } } = profileData || {};

  const badgeDefinitions = [
    { title: 'First Scholar (100 XP)', desc: 'Crossed 100 total XP points', icon: Trophy, unlockedColor: 'text-[#C85A32] border-[#C85A32]/50 bg-[#C85A32]/15' },
    { title: 'Syllabus Guru (500 XP)', desc: 'Crossed 500 total XP points', icon: Award, unlockedColor: 'text-[#D4A359] border-[#D4A359]/50 bg-[#D4A359]/15' },
    { title: 'Unstoppable (3-Day Streak)', desc: 'Logged a 3-day active streak', icon: Flame, unlockedColor: 'text-[#D4A359] border-[#D4A359]/50 bg-[#D4A359]/15' },
    { title: 'Consistency Emperor (7-Day Streak)', desc: 'Logged a 7-day active streak', icon: Sparkles, unlockedColor: 'text-[#6D9F71] border-[#6D9F71]/50 bg-[#6D9F71]/15' }
  ];

  return (
    <div className="page-shell flex-1 flex flex-col gap-6 min-w-0">
      <section aria-label="User Info" className="w-full p-6 rounded-2xl neo-card flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left justify-between">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#C85A32]/50 bg-[#181715] flex items-center justify-center shrink-0">
            {userData?.image ? (
              <img src={userData.image} alt={userData.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8 text-[#8E8980]" />
            )}
          </div>
          <div>
            <h3 className="text-xl font-serif font-bold text-[#EFECE6] leading-tight">{userData?.name}</h3>
            <p className="text-xs text-[#8E8980] mt-1">{userData?.email}</p>
            <div className="flex gap-2 mt-3 flex-wrap justify-center sm:justify-start">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase bg-[#181715] border border-[#36332E] text-[#D4A359]">
                {formatExamLabel(userData?.examPreference)} Mode
              </span>
              <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase bg-[#181715] border border-[#36332E] text-[#8E8980]">
                {userData?.prepLevel} level
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={signingOut}
          onClick={async () => {
            setSigningOut(true);
            await signOut();
            setSigningOut(false);
          }}
          className="min-h-[40px] px-5 py-2 rounded-lg border border-[#D96B6B]/50 bg-[#D96B6B]/15 text-[#EFECE6] hover:bg-[#D96B6B]/25 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
        >
          <LogOut className="w-4 h-4 text-[#D96B6B]" /> {signingOut ? 'Logging out...' : 'Log Out'}
        </button>
      </section>

      <section aria-label="Stats row" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl neo-card text-center flex flex-col justify-center">
          <Flame className="w-6 h-6 text-[#D4A359] mx-auto mb-1.5" />
          <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider">Active Streak</span>
          <span className="text-2xl font-black text-[#EFECE6] mt-1 font-mono">{userData?.currentStreak || 0} Days</span>
        </div>

        <div className="p-5 rounded-2xl neo-card text-center flex flex-col justify-center">
          <CheckCircle className="w-6 h-6 text-[#6D9F71] mx-auto mb-1.5" />
          <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider">Revisions Done</span>
          <span className="text-2xl font-black text-[#EFECE6] mt-1 font-mono">{revisionStats?.completed || 0} cards</span>
        </div>
      </section>

      <section aria-label="Badges wall" className="space-y-3">
        <span className="text-xs uppercase font-black text-[#8E8980] tracking-wider block px-1">Achievement Wall</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {badgeDefinitions.map((def, idx) => {
            const isUnlocked = userData?.badges?.includes(def.title);
            const BadgeIcon = def.icon;

            return (
              <div
                key={idx}
                className={`h-full p-4 rounded-xl border flex items-start gap-3 transition-opacity ${
                  isUnlocked
                    ? `${def.unlockedColor} opacity-100`
                    : 'border-[#36332E] bg-[#23211E] opacity-55'
                }`}
              >
                <span className="p-2 rounded-lg shrink-0 bg-[#181715] border border-[#36332E]">
                  <BadgeIcon className="w-5 h-5" />
                </span>
                <div>
                  <h5 className="text-xs font-bold text-[#EFECE6] leading-tight">{def.title.split(' (')[0]}</h5>
                  <p className="text-[11px] text-[#8E8980] mt-1 leading-normal">{def.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-label="Activity listings">
        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#23211E] rounded-xl border border-[#36332E] mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`min-h-[40px] py-2 text-xs font-extrabold uppercase rounded-lg transition-colors cursor-pointer ${
              activeTab === 'bookmarks' ? 'bg-[#C85A32] text-[#EFECE6]' : 'text-[#8E8980] hover:text-[#EFECE6]'
            }`}
          >
            Bookmarks ({userData?.bookmarks?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quizzes')}
            className={`min-h-[40px] py-2 text-xs font-extrabold uppercase rounded-lg transition-colors cursor-pointer ${
              activeTab === 'quizzes' ? 'bg-[#C85A32] text-[#EFECE6]' : 'text-[#8E8980] hover:text-[#EFECE6]'
            }`}
          >
            Quiz History ({quizAttempts.length})
          </button>
        </div>

        {activeTab === 'bookmarks' ? (
          userData?.bookmarks?.length === 0 ? (
            <div className="py-12 px-4 text-center text-xs text-[#8E8980] border border-dashed border-[#36332E] rounded-2xl bg-[#23211E]">
              No bookmarked articles. Save articles from the dashboard feed to review here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userData?.bookmarks?.map((art) => (
                <button
                  key={art._id}
                  type="button"
                  onClick={() => art?._id && navigate(`/article/${art._id}`)}
                  className="min-w-0 h-full text-left p-5 min-h-[72px] rounded-xl neo-card hover:border-[#4A453E] transition-colors cursor-pointer flex justify-between items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase font-bold text-[#D4A359] tracking-wider block mb-1 truncate">
                      {art.source}
                    </span>
                    <h4 className="text-sm font-serif font-bold text-[#EFECE6] line-clamp-2">
                      {art.title}
                    </h4>
                  </div>
                  <span className="text-[10px] text-[#8E8980] shrink-0 font-semibold uppercase">
                    {new Date(art.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </button>
              ))}
            </div>
          )
        ) : quizAttempts.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-[#8E8980] border border-dashed border-[#36332E] rounded-2xl bg-[#23211E]">
            No completed quiz attempts. Go to the Quiz section to test your current affairs knowledge!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {quizAttempts.map((attempt) => (
              <div
                key={attempt._id}
                className="min-w-0 p-5 rounded-xl neo-card flex justify-between items-center text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-[#181715] border border-[#36332E] flex items-center justify-center text-[#C85A32] shrink-0">
                    <HelpCircle className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-extrabold text-[#EFECE6] block">
                      Score: {attempt.score} / {attempt.totalQuestions}
                    </span>
                    <span className="text-[10px] text-[#8E8980] font-semibold block mt-0.5">
                      Duration: {attempt.completionTime}s
                    </span>
                  </div>
                </div>

                <span className="text-[10px] text-[#8E8980] font-bold uppercase tracking-wider">
                  {new Date(attempt.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
