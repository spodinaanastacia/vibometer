import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, Sun, Moon } from 'lucide-react';
import { organizerApi } from '../api/organizerApi';
import { useOrganizerStore } from '../store/useOrganizerStore';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { setSession, theme, toggleTheme } = useOrganizerStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setLoading(true);
    setError('');
    try {
      const res = await organizerApi.login(email.trim(), password);
      setSession({
        token: res.token,
        organizerId: res.organizer_id,
        email: email.trim().toLowerCase(),
        companyName: res.company_name,
        eventsLimit: 5,
      });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа');
    } finally {
      setLoading(false);
    }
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
          <h1 className="text-3xl font-black tracking-tight text-[#141514] dark:text-white">
            ВАЙБОМЕТР
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Войдите в личный кабинет организатора
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
              ЭЛЕКТРОННАЯ ПОЧТА
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="organizer@vibometer.ru"
                className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 pl-10 pr-4 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
              ПАРОЛЬ
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 pl-10 pr-10 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-xl">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer mt-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'ВОЙТИ'}
          </button>
        </form>
      </div>
    </div>
  );
};
