import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CalendarDays, BarChart3, User, Map, LogOut, Sun, Moon } from 'lucide-react';
import { useOrganizerStore } from '../store/useOrganizerStore';
import { Footer } from './Footer';

export const OrganizerLayout: React.FC = () => {
  const { session, selectedEventId, theme, toggleTheme, logout } = useOrganizerStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Мои мероприятия', mobileLabel: 'События', icon: CalendarDays, end: true },
    {
      to: selectedEventId ? `/event/${selectedEventId}/map` : '/no-event-map',
      label: 'Конструктор карт',
      mobileLabel: 'Карта',
      icon: Map,
      end: true,
    },
    {
      to: selectedEventId ? `/event/${selectedEventId}/analytics` : '/no-event-analytics',
      label: 'Аналитика',
      mobileLabel: 'Аналитика',
      icon: BarChart3,
      end: true,
    },
    { to: '/profile', label: 'Мой профиль', mobileLabel: 'Профиль', icon: User, end: true },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F9F4E8] dark:bg-[#0D0E0D] text-[#141514] dark:text-white transition-colors">
      {/* Десктопный левый сайдбар */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white dark:bg-[#121412] border-r border-zinc-200 dark:border-[#242824] p-5 z-30">
        <div className="flex items-center justify-between mb-8">
          <div onClick={() => navigate('/')} className="cursor-pointer">
            <span className="text-[10px] font-mono tracking-widest text-[#399E00] dark:text-[#5CE600] uppercase block">
              ORGANIZER PANEL
            </span>
            <h1 className="text-xl font-black tracking-tight text-[#399E00] dark:text-[#5CE600]">
              ВАЙБОМЕТР
            </h1>
          </div>

          <button
            onClick={toggleTheme}
            title="Переключить тему"
            className="p-2 rounded-xl bg-zinc-100 dark:bg-[#1C1F1C] text-zinc-700 dark:text-[#5CE600] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              onClick={(e) => {
                if (item.to.startsWith('/no-event')) {
                  e.preventDefault();
                  navigate('/');
                }
              }}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                  isActive
                    ? 'bg-[#5CE600] text-black shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {session && (
          <div className="mt-auto pt-4 border-t border-zinc-200 dark:border-[#242824] space-y-3">
            <div className="bg-[#F9F4E8] dark:bg-[#191C19] p-3 rounded-xl">
              <p className="text-[10px] font-mono text-zinc-400 uppercase">КОМПАНИЯ</p>
              <p className="text-xs font-bold text-[#399E00] dark:text-[#5CE600] mt-0.5 truncate">
                {session.companyName}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-xs font-bold text-red-500 hover:opacity-80 px-2 py-1 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              ВЫЙТИ
            </button>
          </div>
        )}
      </aside>

      {/* Основная область с подвалом */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-0 flex flex-col justify-between">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <Outlet />
        </div>
        <Footer />
      </main>

      {/* Мобильный нижний таббар */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 dark:bg-[#121412]/95 backdrop-blur-md border-t border-zinc-200 dark:border-[#242824] flex justify-around items-center h-16 px-2 z-40">
        {navItems.map((item) => (
          <NavLink
            key={item.mobileLabel}
            to={item.to}
            end={item.end}
            onClick={(e) => {
              if (item.to.startsWith('/no-event')) {
                e.preventDefault();
                navigate('/');
              }
            }}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-full h-full gap-1 text-[10px] font-bold uppercase tracking-wider transition ${
                isActive ? 'text-[#399E00] dark:text-[#5CE600]' : 'text-zinc-400 dark:text-zinc-500'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.mobileLabel}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
