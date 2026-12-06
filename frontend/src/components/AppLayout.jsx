import { Outlet } from 'react-router-dom';
import TopBar from './TopBar';
import BottomNav from './BottomNav';
import DesktopSidebar from './DesktopSidebar';
import RightPanel from './RightPanel';

export default function AppLayout() {
  return (
    <div className="min-h-screen lg:h-screen w-full bg-[#181715] text-[#D2CEC6] overflow-x-clip lg:overflow-hidden">
      <div className="w-full lg:h-full lg:grid lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_300px] lg:gap-6 lg:px-6 lg:py-4">
        <DesktopSidebar />

        <div className="min-w-0 flex-1 flex flex-col min-h-screen lg:min-h-0 lg:h-full lg:overflow-y-auto no-scrollbar">
          <TopBar />

          <main className="flex-1 w-full pb-28 lg:pb-8 min-w-0">
            <Outlet />
          </main>
        </div>

        <RightPanel />
      </div>

      <BottomNav />
    </div>
  );
}
