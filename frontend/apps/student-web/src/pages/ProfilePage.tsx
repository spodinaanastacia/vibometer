import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Save, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useStudentStore } from '../store/useStudentStore';

export const ProfilePage: React.FC = () => {
  const { profile, updateProfile, toggleTheme, theme, activeEventId } = useStudentStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState(profile?.email ?? '');
  const [lastName, setLastName] = useState(profile?.lastName ?? '');
  const [firstName, setFirstName] = useState(profile?.firstName ?? '');
  const [middleName, setMiddleName] = useState(profile?.middleName ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!profile) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="flex justify-end mb-4">
          <button
            onClick={toggleTheme}
            title="Сменить тему"
            className="p-3 rounded-2xl bg-[#383838] dark:bg-[#161816] text-white transition cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-[#5CE600]" /> : <Moon className="w-5 h-5 text-[#5CE600]" />}
          </button>
        </div>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          Вы еще не зарегистрированы ни на одном мероприятии.
        </p>
        <button
          onClick={() =>
            navigate(activeEventId ? `/event/${activeEventId}/register` : '/?tab=ACTIVE')
          }
          className="px-6 py-3 rounded-xl bg-[#5CE600] text-black font-black text-xs uppercase cursor-pointer"
        >
          {activeEventId ? 'Перейти к регистрации' : 'Выбрать мероприятие'}
        </button>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ email, lastName, firstName, middleName });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Заголовок и переключатель темы */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono font-bold text-[#48B800] dark:text-[#5CE600] uppercase tracking-widest">
            PERSONAL DATABASE UPDATE
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase mt-0.5 text-[#222422] dark:text-white">
            МОЙ ПРОФИЛЬ
          </h1>
        </div>

        <button
          onClick={toggleTheme}
          title="Сменить тему"
          className="p-3 rounded-2xl bg-[#383838] dark:bg-[#161816] border border-transparent dark:border-[#262A26] hover:border-[#5CE600] text-white transition cursor-pointer shadow-md dark:shadow-none"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-[#5CE600]" />
          ) : (
            <Moon className="w-5 h-5 text-[#5CE600]" />
          )}
        </button>
      </div>

      {/* Блок ID */}
      <div className="bg-white/60 dark:bg-[#161816] border border-black/10 dark:border-[#262A26] rounded-2xl p-4 flex items-center justify-between">
        <span className="text-xs font-mono font-semibold text-zinc-600 dark:text-zinc-400">
          ID УЧАСТНИКА:
        </span>
        <span className="text-sm font-mono font-bold text-[#45B300] dark:text-[#5CE600]">
          {profile.sessionCode}
        </span>
      </div>

      {/* Форма личных данных */}
      <form
        onSubmit={handleSave}
        className="bg-white/60 dark:bg-[#161816] border border-black/10 dark:border-[#262A26] rounded-3xl p-6 sm:p-8 space-y-5"
      >
        {/* Поле Email + статус подтверждения */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[10px] font-mono font-bold text-zinc-600 dark:text-zinc-400 uppercase">
              ЭЛЕКТРОННАЯ ПОЧТА
            </label>
            <span
              className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase flex items-center gap-1 ${
                profile.emailVerified
                  ? 'bg-[#5CE600] text-black'
                  : 'bg-[#383838] dark:bg-zinc-800 text-zinc-200 dark:text-zinc-400'
              }`}
            >
              {profile.emailVerified ? (
                <>
                  <CheckCircle2 className="w-3 h-3" /> ПОДТВЕРЖДЕН
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3 h-3" /> НЕ ПОДТВЕРЖДЕН
                </>
              )}
            </span>
          </div>
          <input
            type="email"
            disabled={profile.emailVerified}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#383838] dark:bg-[#1E211E] border border-transparent dark:border-[#2E332E] focus:border-[#5CE600] disabled:opacity-60 rounded-xl py-3.5 px-4 text-sm text-white outline-none"
          />
          {!profile.emailVerified && (
            <p className="text-[11px] text-zinc-600 dark:text-zinc-500 mt-1">
              Вы можете изменить email до момента его подтверждения.
            </p>
          )}
        </div>

        {/* Поля ФИО */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-600 dark:text-zinc-400 uppercase mb-2">
              ФАМИЛИЯ
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Введите фамилию"
              className="w-full bg-[#383838] dark:bg-[#1E211E] border border-transparent dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm text-white placeholder:text-zinc-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-600 dark:text-zinc-400 uppercase mb-2">
              ИМЯ
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Введите имя"
              className="w-full bg-[#383838] dark:bg-[#1E211E] border border-transparent dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm text-white placeholder:text-zinc-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-600 dark:text-zinc-400 uppercase mb-2">
              ОТЧЕСТВО
            </label>
            <input
              type="text"
              value={middleName}
              onChange={(e) => setMiddleName(e.target.value)}
              placeholder="Введите отчество"
              className="w-full bg-[#383838] dark:bg-[#1E211E] border border-transparent dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm text-white placeholder:text-zinc-400 outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-4 rounded-2xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_0_20px_rgba(92,230,0,0.25)]"
        >
          <Save className="w-4 h-4" />
          СОХРАНИТЬ ИЗМЕНЕНИЯ ПРОФИЛЯ
        </button>

        {savedNotice && (
          <p className="text-center text-xs font-bold text-[#45B300] dark:text-[#5CE600]">
            ✓ Изменения успешно сохранены!
          </p>
        )}
      </form>
    </div>
  );
};
