import { useNavigate } from 'react-router-dom';
import { Flame, Award, Clock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function TopBar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const xp = user?.xp || 0;
  const streak = user?.currentStreak || 0;
  const dailyGoal = user?.dailyGoal || 15;

  const articlesTarget = dailyGoal === 15 ? 3 : dailyGoal === 30 ? 6 : 12;
  const readTodayCount = Math.min(articlesTarget, Math.floor(xp / 10) % articlesTarget || 1);
  const progressPercent = Math.min(100, Math.round((readTodayCount / articlesTarget) * 100));

  return (
    <header className="w-full px-4 sm:px-6 lg:px-8 py-3.5 glass-panel border-b flex items-center justify-between sticky top-0 z-30">
      <button
        type="button"
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2 cursor-pointer lg:hidden min-h-[40px]"
      >
        <div className="w-9 h-9 rounded-lg bg-[#C85A32] flex items-center justify-center shrink-0">
          <span className="font-serif font-bold text-lg text-[#EFECE6]">N</span>
        </div>
        <span className="font-serif font-bold text-base tracking-tight hidden sm:inline-block text-[#EFECE6]">
          News<span className="text-[#C85A32]">Brief</span>
        </span>
      </button>

      <div className="hidden lg:block font-serif font-bold text-lg text-[#EFECE6]">
        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 ml-auto lg:ml-0">
        <div className="flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg bg-[#181715] border border-[#36332E]">
          <Flame className="w-4 h-4 text-[#D4A359] fill-[#D4A359]" />
          <span className="font-bold text-sm text-[#EFECE6]">{streak}</span>
          <span className="text-[10px] uppercase font-bold text-[#D4A359] tracking-wider hidden sm:inline">Days</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg bg-[#181715] border border-[#36332E]">
          <Award className="w-4 h-4 text-[#C85A32]" />
          <span className="font-bold text-sm text-[#EFECE6]">{xp}</span>
          <span className="text-[10px] uppercase font-bold text-[#8E8980] tracking-wider">XP</span>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 min-h-[38px] rounded-lg bg-[#181715] border border-[#36332E]">
          <div className="relative w-5 h-5 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="10" cy="10" r="8" stroke="#36332E" strokeWidth="2.5" fill="transparent" />
              <circle
                cx="10"
                cy="10"
                r="8"
                stroke="#C85A32"
                strokeWidth="2.5"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 8}`}
                strokeDashoffset={`${2 * Math.PI * 8 * (1 - progressPercent / 100)}`}
                className="transition-all duration-300"
              />
            </svg>
            <Clock className="w-2.5 h-2.5 absolute text-[#8E8980]" />
          </div>
          <div className="flex flex-col text-[10px]">
            <span className="font-extrabold text-[#EFECE6] leading-none">{readTodayCount * 5}m</span>
            <span className="text-[#8E8980] font-semibold uppercase leading-none mt-0.5">/ {dailyGoal}m</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/profile')}
          aria-label="Open profile"
          className="w-10 h-10 rounded-full overflow-hidden border border-[#36332E] hover:border-[#C85A32] bg-[#181715] cursor-pointer transition-colors flex items-center justify-center shrink-0"
        >
          {user?.image ? (
            <img src={user.image} alt={user.name || 'User'} className="w-full h-full object-cover" />
          ) : (
            <User className="w-4 h-4 text-[#8E8980]" />
          )}
        </button>
      </div>
    </header>
  );
}
