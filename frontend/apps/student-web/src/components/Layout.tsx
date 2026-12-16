import React from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutGrid, Map, User, LogOut, Sun, Moon } from 'lucide-react';
import { useStudentStore } from '../store/useStudentStore';
import { Footer } from './Footer';

export const Layout: React.FC = () => {
  const { profile, activeEventId, logout, theme, toggleTheme } = useStudentStore();
  const navigate = useNavigate();
  const location = useLocation();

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

  const getHeaderTitle = () => {
    if (location.pathname.includes('/stands')) return 'КАТАЛОГ ВЫСТАВОЧНЫХ СТЕНДОВ';
    if (location.pathname.includes('/profile')) return 'ЛИЧНЫЕ ДАННЫЕ УЧАСТНИКА';
    if (location.pathname.includes('/map')) return 'ИНТЕРАКТИВНАЯ КАРТА ПЛОЩАДКИ';
    return 'ВАЙБОМЕТР';
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F4E8] dark:bg-[#0D0E0D] text-[#141514] dark:text-white transition-colors duration-200">
      {/* Верхняя белая шапка (светлая десктопная версия по макету) */}
      <header className="hidden md:flex dark:hidden sticky top-0 z-40 h-16 bg-white border-b border-zinc-200 px-6 items-center justify-between text-[#141514] shadow-xs">
        <div
          onClick={() => navigate('/')}
          className="w-56 flex items-center gap-2 cursor-pointer"
        >
          <span className="text-xl font-black tracking-tight text-[#5CE600]">ВАЙБОМЕТР</span>
        </div>

        <h2 className="text-lg font-black tracking-wide uppercase text-[#141514]">
          {getHeaderTitle()}
        </h2>

        <div className="w-56 flex items-center justify-end gap-3">
          <button
            onClick={toggleTheme}
            title="Переключить тему"
            className="p-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#5CE600]" />
            ) : (
              <Moon className="w-4 h-4 text-zinc-700" />
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Десктопный левый сайдбар */}
        <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:top-16 md:bottom-0 dark:md:top-0 bg-[#F9F4E8] dark:bg-[#121412] border-r border-zinc-200/80 dark:border-[#242824] p-5 z-30">
          {/* Логотип внутри сайдбара только для тёмной темы */}
          <div
            onClick={() => navigate('/')}
            className="hidden dark:flex cursor-pointer mb-8 items-center justify-between"
          >
            <div>
              <span className="text-[10px] font-mono tracking-widest text-[#5CE600] uppercase block">
                SYSTEM v1.0
              </span>
              <h1 className="text-xl font-black tracking-tight text-white">ВАЙБОМЕТР</h1>
            </div>
          </div>

          <nav className="flex-1 space-y-1.5 mt-2 dark:mt-0">
            {navItems.map((item) => (
              <NavLink
                key={item.desktopLabel}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#E5F7DC] text-[#287A00] dark:bg-[#5CE600]/15 dark:text-[#5CE600] border-l-4 border-[#5CE600]'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span>{item.desktopLabel}</span>
              </NavLink>
            ))}
          </nav>

          {profile && (
            <div className="mt-auto pt-4 border-t border-zinc-200 dark:border-[#242824] space-y-4">
              <div className="bg-white dark:bg-[#191C19] p-3 rounded-xl border border-zinc-200 dark:border-[#2A2E2A]">
                <p className="text-[10px] font-mono text-zinc-400 uppercase">SESSION ID</p>
                <p className="text-xs font-mono font-bold text-[#287A00] dark:text-[#5CE600] mt-0.5">
                  {profile.sessionCode}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-xs font-semibold text-red-500 dark:text-red-400 hover:opacity-80 px-2 py-1 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                ВЫЙТИ
              </button>
            </div>
          )}
        </aside>

        {/* Основная рабочая область с подвалом */}
        <main className="flex-1 md:pl-64 pb-20 md:pb-0 flex flex-col justify-between">
          <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>

      {/* Мобильная нижняя навигация */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 dark:bg-[#121412]/95 backdrop-blur-md border-t border-zinc-200 dark:border-[#242824] flex justify-around items-center h-16 px-2 z-40">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-full h-full gap-1 text-[10px] font-bold uppercase tracking-wider transition ${
                isActive
                  ? 'text-[#399E00] dark:text-[#5CE600]'
                  : 'text-zinc-400 dark:text-zinc-500'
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
