import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Brain, Calendar, Bookmark, Search, User, ShieldAlert, LogOut } from 'lucide-react';
import { useAppStore, formatExamLabel } from '../store/appStore';
import { useAuth } from '../context/AuthContext';

export default function DesktopSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { examPreference } = useAppStore();
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const navItems = [
    { label: 'Dashboard', icon: Home, path: '/dashboard' },
    { label: 'Quiz Mode', icon: Brain, path: '/quiz' },
    { label: 'Revision', icon: Calendar, path: '/revision' },
    { label: 'Bookmarks', icon: Bookmark, path: '/bookmarks' },
    { label: 'Search', icon: Search, path: '/search' },
    { label: 'Profile', icon: User, path: '/profile' },
    ...(user?.role === 'admin' ? [{ label: 'Admin', icon: ShieldAlert, path: '/admin' }] : [])
  ];

  return (
    <aside className="hidden lg:flex flex-col h-[calc(100vh-32px)] sticky top-4 neo-card overflow-hidden">
      <div className="p-5 pb-2">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-3 cursor-pointer mb-7 w-full text-left min-h-[40px]"
        >
          <div className="w-10 h-10 rounded-lg bg-[#C85A32] flex items-center justify-center shrink-0">
            <span className="font-serif font-bold text-xl text-[#EFECE6]">N</span>
          </div>
          <span className="font-serif font-bold text-xl tracking-tight text-[#EFECE6]">
            News<span className="text-[#C85A32]">Brief</span>
          </span>
        </button>

        <div className="text-[10px] uppercase font-bold text-[#8E8980] mb-3 tracking-widest pl-2">Menu</div>
        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 min-h-[40px] rounded-lg transition-colors duration-150 border cursor-pointer ${
                  isActive
                    ? 'text-[#EFECE6] bg-[#C85A32]/20 border-[#C85A32]/60'
                    : 'border-transparent text-[#8E8980] hover:bg-[#181715] hover:text-[#EFECE6]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#C85A32]' : ''}`} />
                <span className="font-semibold text-sm">{item.label}</span>
                {isActive && <div className="w-1.5 h-1.5 rounded-full ml-auto bg-[#C85A32]" />}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-5 pt-2">
        <div className="text-[10px] uppercase font-bold text-[#8E8980] mb-2 tracking-widest pl-2">Preferences</div>
        <div className="flex items-center gap-2.5 w-full px-3 py-2.5 min-h-[40px] rounded-lg bg-[#181715] border border-[#36332E] mb-3">
          <div className="w-2 h-2 rounded-full bg-[#D4A359]" />
          <span className="font-bold text-sm text-[#EFECE6]">{formatExamLabel(examPreference)}</span>
        </div>

        <button
          type="button"
          disabled={signingOut}
          onClick={async () => {
            setSigningOut(true);
            await signOut();
            setSigningOut(false);
          }}
          className="flex items-center gap-3 w-full px-3 py-2.5 min-h-[40px] rounded-lg transition-colors duration-150 border border-transparent text-[#8E8980] hover:bg-[#D96B6B]/15 hover:text-[#EFECE6] hover:border-[#D96B6B]/40 cursor-pointer disabled:opacity-50"
        >
          <LogOut className="w-4 h-4" />
          <span className="font-semibold text-sm">{signingOut ? 'Logging out...' : 'Logout'}</span>
        </button>
      </div>
    </aside>
  );
}
