import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutGrid, Map, User, LogOut } from 'lucide-react';
import { useStudentStore } from '../store/useStudentStore';

export const Layout: React.FC = () => {
  const { profile, activeEventId, logout } = useStudentStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const mapPath = activeEventId ? `/event/${activeEventId}/map` : '/map';

  const navItems = [
    { to: '/', label: 'Главная', desktopLabel: 'Главный дашборд', icon: LayoutGrid, end: true },
    { to: mapPath, label: 'Карта', desktopLabel: 'Карта форума', icon: Map },
    { to: '/profile', label: 'Профиль', desktopLabel: 'Мой профиль', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F6E7E5] dark:bg-[#0D0E0D] text-[#222422] dark:text-white transition-colors duration-200">
      {/* Десктопный левый сайдбар (графитовый в светлой теме, черный в темной) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#363636] dark:bg-[#121412] border-r border-[#474747] dark:border-[#242824] p-5 z-30 text-white">
        <div
          onClick={() => navigate('/')}
          className="cursor-pointer mb-8 flex items-center justify-between"
        >
          <div>
            <span className="text-[10px] font-mono tracking-widest text-[#5CE600] uppercase block">
              SYSTEM v1.0
            </span>
            <h1 className="text-xl font-black tracking-tight text-white">ВАЙБОМЕТР</h1>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.desktopLabel}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#5CE600]/20 text-[#5CE600] border-l-4 border-[#5CE600]'
                    : 'text-zinc-300 dark:text-zinc-400 hover:text-white hover:bg-white/10'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.desktopLabel}</span>
            </NavLink>
          ))}
        </nav>

        {profile && (
          <div className="mt-auto pt-4 border-t border-white/15 dark:border-[#242824] space-y-4">
            <div className="bg-[#292929] dark:bg-[#191C19] p-3 rounded-xl border border-white/10 dark:border-[#2A2E2A]">
              <p className="text-[10px] font-mono text-zinc-400 uppercase">SESSION ID</p>
              <p className="text-xs font-mono font-bold text-[#5CE600] mt-0.5">
                {profile.sessionCode}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 px-2 py-1 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              ВЫЙТИ
            </button>
          </div>
        )}
      </aside>

      {/* Основная рабочая область */}
      <main className="flex-1 md:pl-64 pb-24 md:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <Outlet />
        </div>
      </main>

      {/* Мобильная нижняя навигация */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#363636] dark:bg-[#121412]/95 backdrop-blur-md border-t border-[#474747] dark:border-[#242824] flex justify-around items-center h-16 px-2 z-40">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-full h-full gap-1 text-[10px] font-bold uppercase tracking-wider transition ${
                isActive ? 'text-[#5CE600]' : 'text-zinc-400'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
