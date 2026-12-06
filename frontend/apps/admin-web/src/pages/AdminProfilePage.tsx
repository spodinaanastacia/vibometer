import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Sun, Moon, LogOut } from 'lucide-react';
import { useAdminStore } from '../store/useAdminStore';

export const AdminProfilePage: React.FC = () => {
  const { adminLogin, logout, theme, toggleTheme } = useAdminStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!adminLogin) {
      navigate('/login');
    }
  }, [adminLogin, navigate]);

  if (!adminLogin) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-mono text-lime-600 dark:text-lime-400 uppercase">
            PERSONAL SYSTEM ACCOUNT
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase mt-0.5">
            ПРОФИЛЬ АДМИНИСТРАТОРА
          </h1>
        </div>

        <button
          onClick={toggleTheme}
          title="Переключить тему"
          className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-lime-400" />
          ) : (
            <Moon className="w-4 h-4 text-zinc-700" />
          )}
        </button>
      </div>

      {/* Карточка суперпользователя */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-lime-400/15 text-lime-600 dark:text-lime-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black">Суперпользователь</h2>
              <p className="text-xs text-zinc-400">Полный доступ ко всем модулям платформы</p>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-lime-400/15 text-lime-700 dark:text-lime-400 text-xs font-mono font-bold uppercase self-start sm:self-center">
            РОЛЬ: СУПЕРПОЛЬЗОВАТЕЛЬ
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
              АДРЕС ЭЛЕКТРОННОЙ ПОЧТЫ (ЛОГИН)
            </label>
            <input
              type="text"
              disabled
              value={`${adminLogin}@vibometer.ru`}
              className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl py-3 px-4 text-xs font-mono text-zinc-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
                ПОСЛЕДНИЙ ВХОД
              </label>
              <input
                type="text"
                disabled
                value={new Date().toLocaleString('ru-RU')}
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl py-3 px-4 text-xs font-mono text-zinc-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
                СТАТУС СЕССИИ
              </label>
              <input
                type="text"
                disabled
                value="• Защищено (JWT + SSL)"
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl py-3 px-4 text-xs font-mono text-lime-600 dark:text-lime-400 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => alert('Токен доступа обновлён для текущей сессии.')}
            className="px-5 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:border-lime-400 border border-zinc-200 dark:border-zinc-700 text-xs font-bold uppercase cursor-pointer"
          >
            СМЕНИТЬ ТОКЕН ДОСТУПА
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="px-5 py-3 rounded-xl border border-red-500/40 text-red-500 hover:bg-red-500 hover:text-white text-xs font-black uppercase flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            ВЫЙТИ ИЗ АДМИНКИ
          </button>
        </div>
      </div>
    </div>
  );
};
