import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sun, Moon, Building2 } from 'lucide-react';
import { useOrganizerStore } from '../store/useOrganizerStore';
import { organizerApi } from '../api/organizerApi';

export const ProfilePage: React.FC = () => {
  const { session, updateCompanyName, theme, toggleTheme } = useOrganizerStore();
  const navigate = useNavigate();

  const [company, setCompany] = useState(session?.companyName ?? '');
  const [eventsCount, setEventsCount] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!session) {
      navigate('/login');
      return;
    }
    organizerApi
      .getEvents(session.organizerId)
      .then((list) => setEventsCount(list.length))
      .catch(() => {});
  }, [session, navigate]);

  if (!session) return null;

  const limit = session.eventsLimit || 5;
  const percent = Math.min(100, Math.round((eventsCount / limit) * 100));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyName(company.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono text-[#399E00] dark:text-[#5CE600] uppercase">
            НАСТРОЙКИ АККАУНТА КОМПАНИИ
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase mt-0.5">
            ПРОФИЛЬ ОРГАНИЗАТОРА
          </h1>
        </div>

        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-white dark:bg-[#191C19] border border-zinc-200 dark:border-[#2A2E2A] cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-[#5CE600]" />
          ) : (
            <Moon className="w-4 h-4 text-zinc-700" />
          )}
        </button>
      </div>

      {/* Единая карточка профиля по десктопному макету */}
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm dark:shadow-none"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F9F4E8] dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] flex items-center justify-center text-[#399E00] dark:text-[#5CE600]">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-black">Компания: {session.companyName}</h2>
            <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-[#E5F7DC] dark:bg-[#5CE600]/15 text-[#287A00] dark:text-[#5CE600] text-[10px] font-mono font-bold uppercase">
              <CheckCircle2 className="w-3 h-3" /> АККАУНТ ПОДТВЕРЖДЁН
            </span>
          </div>
        </div>

        {/* Шкала квоты мероприятий */}
        <div className="bg-[#F9F4E8]/70 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2A2E2A] rounded-2xl p-4 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-zinc-600 dark:text-zinc-300">Доступно в рамках тарифа:</span>
            <span className="font-mono">
              {eventsCount} из {limit}
            </span>
          </div>
          <div className="w-full h-2 bg-zinc-200 dark:bg-[#121412] rounded-full overflow-hidden">
            <div className="h-full bg-[#5CE600] transition-all" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1.5">
              ЭЛЕКТРОННАЯ ПОЧТА (ЛОГИН)
            </label>
            <input
              type="email"
              disabled
              value={session.email}
              className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] rounded-xl py-3 px-4 text-sm text-zinc-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1.5">
              НАИМЕНОВАНИЕ КОМПАНИИ
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full bg-white dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 py-3.5 rounded-xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            СОХРАНИТЬ ИЗМЕНЕНИЯ
          </button>
          <button
            type="button"
            onClick={() => alert('Функция смены пароля доступна через администратора системы.')}
            className="px-6 py-3.5 rounded-xl bg-zinc-100 dark:bg-[#222522] text-zinc-700 dark:text-zinc-300 font-bold text-xs uppercase cursor-pointer"
          >
            СМЕНИТЬ ПАРОЛЬ
          </button>
        </div>

        {saved && (
          <p className="text-center text-xs font-bold text-[#399E00] dark:text-[#5CE600]">
            ✓ Изменения успешно сохранены!
          </p>
        )}
      </form>
    </div>
  );
};
