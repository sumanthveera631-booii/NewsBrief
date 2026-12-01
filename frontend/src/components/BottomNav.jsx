import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Brain, Calendar, Search, User } from 'lucide-react';

export default function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Home', icon: Home, path: '/dashboard' },
    { label: 'Quiz', icon: Brain, path: '/quiz' },
    { label: 'Revision', icon: Calendar, path: '/revision' },
    { label: 'Search', icon: Search, path: '/search' },
    { label: 'Profile', icon: User, path: '/profile' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 px-3 pb-3 md:px-6 md:pb-5 pointer-events-none flex justify-center lg:hidden">
      <nav className="w-full pointer-events-auto rounded-xl glass-panel-elevated flex items-center justify-around py-1.5 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.path)}
              className="flex flex-col items-center justify-center min-h-[40px] min-w-[40px] px-2 py-1.5 rounded-lg transition-colors duration-150 relative cursor-pointer"
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-[#C85A32]' : 'text-[#8E8980] hover:text-[#EFECE6]'}`} />
              <span className={`text-[10px] font-bold uppercase mt-1 tracking-wider ${isActive ? 'text-[#C85A32]' : 'text-[#8E8980]'}`}>
                {item.label}
              </span>
              {isActive && <div className="absolute bottom-0.5 w-1 h-1 rounded-full bg-[#C85A32]" />}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
