import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, User, Lock, Sun, Moon } from 'lucide-react';
import { useAdminStore } from '../store/useAdminStore';

export const LoginPage: React.FC = () => {
  const [loginInput, setLoginInput] = useState('superadmin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { login, theme, toggleTheme } = useAdminStore();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginInput.trim() || !password.trim()) {
      setError('Введите логин и пароль администратора');
      return;
    }
    login(loginInput.trim());
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#F9F4E8] dark:bg-[#0D0E0D] px-4 relative">
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-2.5 rounded-xl bg-white dark:bg-[#191C19] border border-zinc-200 dark:border-[#2A2E2A] text-zinc-700 dark:text-[#5CE600] cursor-pointer"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="w-full max-w-md bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-8 sm:p-10 shadow-xl dark:shadow-none space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-[#141514] dark:text-white">
            АДМИНИСТРИРОВАНИЕ
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Системный доступ к платформе Вайбометр
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1.5">
              ЛОГИН ОПЕРАТОРА
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 pl-10 pr-4 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1.5">
              КЛЮЧ ДОСТУПА (ПАРОЛЬ)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 pl-10 pr-4 text-sm outline-none"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider cursor-pointer mt-2"
          >
            ВОЙТИ В СИСТЕМУ
          </button>
        </form>
      </div>
    </div>
  );
};
