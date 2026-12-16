import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Building2, Search, User, LogOut, Sun, Moon } from 'lucide-react';
import { useAdminStore } from '../store/useAdminStore';
import { Footer } from './Footer';

export const AdminLayout: React.FC = () => {
  const { adminLogin, logout, theme, toggleTheme } = useAdminStore();
  const [topSearch, setTopSearch] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topSearch.trim().length >= 2) {
      navigate(`/audit?q=${encodeURIComponent(topSearch.trim())}`);
    }
  };

  const navItems = [
    { to: '/', label: 'Управление организаторами', mobileLabel: 'Организаторы', icon: Building2, end: true },
    { to: '/audit', label: 'Глобальный аудит БД', mobileLabel: 'Аудит БД', icon: Search, end: true },
    { to: '/profile', label: 'Мой профиль', mobileLabel: 'Профиль', icon: User, end: true },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F9F4E8] dark:bg-[#0D0E0D] text-[#141514] dark:text-white transition-colors">
      {/* Десктопный левый сайдбар */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#F9F4E8] dark:bg-[#121412] border-r border-zinc-200 dark:border-[#242824] p-5 z-30">
        <div className="mb-8">
          <div onClick={() => navigate('/')} className="cursor-pointer">
            <h1 className="text-xl font-black tracking-tight text-[#141514] dark:text-[#5CE600]">
              ВАЙБОМЕТР
            </h1>
            <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase block mt-0.5">
              ADMIN CONSOLE
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                  isActive
                    ? 'bg-[#5CE600] text-black shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="leading-tight">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {adminLogin && (
          <div className="mt-auto pt-4 border-t border-zinc-200 dark:border-[#242824]">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-xs font-black text-red-500 hover:opacity-80 px-2 py-1.5 uppercase cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              ВЫЙТИ
            </button>
          </div>
        )}
      </aside>

      {/* Основная колонка со сквозной верхней строкой поиска и подвалом */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        <header className="hidden md:flex h-16 bg-white dark:bg-[#121412] border-b border-zinc-200 dark:border-[#242824] px-8 items-center justify-between gap-4 sticky top-0 z-20">
          <form onSubmit={handleTopSearchSubmit} className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              placeholder="Глобальный поиск по email, UUID, названию..."
              className="w-full bg-[#F9F4E8]/70 dark:bg-[#191C19] border border-zinc-200 dark:border-[#262A26] focus:border-[#5CE600] rounded-xl py-2 pl-10 pr-4 text-xs outline-none"
            />
          </form>

          <button
            onClick={toggleTheme}
            title="Переключить тему"
            className="p-2.5 rounded-xl bg-zinc-100 dark:bg-[#191C19] text-zinc-700 dark:text-[#5CE600] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 pb-20 md:pb-0 flex flex-col justify-between">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>

      {/* Мобильный нижний таббар */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 dark:bg-[#121412]/95 backdrop-blur-md border-t border-zinc-200 dark:border-[#242824] flex justify-around items-center h-16 px-2 z-40">
        {navItems.map((item) => (
          <NavLink
            key={item.mobileLabel}
            to={item.to}
            end={item.end}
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
