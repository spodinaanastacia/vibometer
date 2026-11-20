import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { useStudentStore } from '../store/useStudentStore';
import { studentApi } from '../api/studentApi';

export const RegisterPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { profile, setBackendAuth } = useStudentStore();

  const [email, setEmail] = useState(profile?.email ?? '');
  const [pdConsent, setPdConsent] = useState(false);
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit = isEmailValid && pdConsent && !isLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailValid) {
      setError('Укажите корректный адрес электронной почты');
      return;
    }
    if (!pdConsent || !eventId) return;

    setIsLoading(true);
    setError('');

    try {
      const authData = await studentApi.authStudent(eventId, email.trim(), newsletterConsent);
      setBackendAuth({
        studentId: authData.student_id,
        eventStudentId: authData.event_student_id,
        email: authData.email,
        newsletterConsent,
        eventId,
      });
      navigate(`/event/${eventId}/stands`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка подключения к серверу');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-2">
      <div className="w-full max-w-md bg-[#6E6E6E] dark:bg-[#161816] border border-black/10 dark:border-[#262A26] rounded-3xl p-6 sm:p-8 shadow-2xl text-white">
        <div className="mb-6 text-center sm:text-left">
          <span className="text-[10px] font-mono font-bold text-[#5CE600] uppercase tracking-widest">
            РЕГИСТРАЦИЯ НА МЕРОПРИЯТИЕ
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1 text-white">
            Регистрация на мероприятие
          </h1>
          <p className="text-xs text-zinc-200 dark:text-zinc-400 mt-2">
            Введите ваш email, чтобы получить доступ к оценке стендов и интерактивной карте зала.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-200 dark:text-zinc-400 uppercase mb-2">
              EMAIL *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="email@domain.com"
                className="w-full bg-white dark:bg-[#1E211E] border border-transparent dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#222422] dark:text-white placeholder:text-zinc-400 outline-none transition"
              />
            </div>
            {error && (
              <p className="text-xs text-red-200 dark:text-red-400 mt-2 bg-red-500/20 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={pdConsent}
                onChange={(e) => setPdConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#5CE600] rounded"
              />
              <span className="text-xs text-zinc-100 dark:text-zinc-300 leading-snug">
                * Я согласен на обработку{' '}
                <a
                  href="#privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Текст согласия на обработку персональных данных Вайбометр.');
                  }}
                  className="text-[#5CE600] font-semibold underline"
                >
                  персональных данных
                </a>
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={newsletterConsent}
                onChange={(e) => setNewsletterConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#5CE600] rounded"
              />
              <span className="text-xs text-zinc-200 dark:text-zinc-400 leading-snug">
                Хочу получать новости и приглашения на будущие мероприятия
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition ${
              canSubmit
                ? 'bg-[#5CE600] text-black hover:bg-[#6EFF0A] cursor-pointer shadow-lg'
                : 'bg-white/90 dark:bg-[#232623] text-zinc-500 dark:text-zinc-600 cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <>
                ПОДКЛЮЧЕНИЕ... <Loader2 className="w-4 h-4 animate-spin" />
              </>
            ) : canSubmit ? (
              <>
                ПРОДОЛЖИТЬ <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                ПРОДОЛЖИТЬ <Lock className="w-4 h-4" />
              </>
            )}
          </button>

          {!canSubmit && !isLoading && (
            <p className="text-[11px] text-center text-zinc-200 dark:text-zinc-500">
              Заполните все обязательные поля
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
