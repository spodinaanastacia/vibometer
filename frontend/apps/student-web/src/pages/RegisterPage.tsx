import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { useStudentStore } from '../store/useStudentStore';
import { studentApi, getYandexAuthUrl } from '../api/studentApi';

export const RegisterPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { profile, setBackendAuth } = useStudentStore();

  const [email, setEmail] = useState(profile?.email ?? '');
  const [pdConsent, setPdConsent] = useState(false);
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Если пользователь уже зарегистрирован через вкладку "Профиль" — привязываем автоматически
  React.useEffect(() => {
    if (!eventId || !profile?.email) return;
    setIsLoading(true);
    studentApi
      .authStudent(eventId, profile.email, profile.newsletterConsent)
      .then((authData) => {
        setBackendAuth({
          studentId: authData.student_id,
          eventStudentId: authData.event_student_id,
          email: authData.email,
          newsletterConsent: profile.newsletterConsent,
          eventId,
        });
        navigate(`/event/${eventId}/stands`, { replace: true });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Ошибка подключения к серверу');
        setIsLoading(false);
      });
  }, [eventId, profile, setBackendAuth, navigate]);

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
      <div className="w-full max-w-md bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-6 sm:p-8 shadow-md dark:shadow-2xl text-[#141514] dark:text-white">
        <div className="mb-6 text-center">
          <span className="text-[10px] font-mono font-bold text-[#399E00] dark:text-[#5CE600] uppercase tracking-widest">
            РЕГИСТРАЦИЯ НА МЕРОПРИЯТИЕ
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1 text-[#141514] dark:text-white">
            Вход для участников
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
            Подтвердите согласие на обработку данных и войдите через Яндекс ID, чтобы оценивать стенды.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Чекбоксы согласия */}
          <div className="space-y-3 bg-[#F9F4E8]/70 dark:bg-[#1E211E] p-4 rounded-2xl border border-zinc-200 dark:border-[#2E332E]">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={pdConsent}
                onChange={(e) => setPdConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#5CE600] rounded"
              />
              <span className="text-xs text-zinc-700 dark:text-zinc-300 leading-snug">
                * Я согласен на обработку{' '}
                <a
                  href="#privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Текст согласия на обработку персональных данных Вайбометр.');
                  }}
                  className="text-[#399E00] dark:text-[#5CE600] font-semibold underline"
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
              <span className="text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
                Хочу получать новости и приглашения на будущие мероприятия
              </span>
            </label>
          </div>

          {/* Главная кнопка Яндекс ID */}
          <button
            type="button"
            disabled={!pdConsent || isLoading}
            onClick={() => {
              window.location.href = getYandexAuthUrl({
                eventId,
                newsletterConsent,
              });
            }}
            className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 transition ${
              pdConsent
                ? 'bg-[#141514] hover:bg-black dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black cursor-pointer shadow-md'
                : 'bg-zinc-100 dark:bg-[#232623] text-zinc-400 dark:text-zinc-600 cursor-not-allowed'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-[#FC3F1D] text-white font-black text-xs flex items-center justify-center">
              Я
            </span>
            Войти с Яндекс ID
          </button>

          {!pdConsent && (
            <p className="text-[11px] text-center text-zinc-400 dark:text-zinc-500">
              Поставьте галочку согласия на обработку персональных данных, чтобы активировать вход
            </p>
          )}

          {/* Разделитель */}
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-zinc-200 dark:border-[#2A2E2A]" />
            <span className="shrink mx-3 text-[10px] font-mono uppercase text-zinc-400">
              или по email
            </span>
            <div className="flex-grow border-t border-zinc-200 dark:border-[#2A2E2A]" />
          </div>

          <div>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="email@domain.com"
                className="w-full bg-white dark:bg-[#1E211E] border border-zinc-300 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#141514] dark:text-white placeholder:text-zinc-400 outline-none transition"
              />
            </div>
            {error && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-2 bg-red-50 dark:bg-red-500/20 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition ${
              canSubmit
                ? 'bg-[#5CE600] text-black hover:bg-[#6EFF0A] cursor-pointer shadow-sm'
                : 'bg-zinc-100 dark:bg-[#232623] text-zinc-400 dark:text-zinc-600 border border-zinc-200 dark:border-transparent cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <>
                ПОДКЛЮЧЕНИЕ... <Loader2 className="w-4 h-4 animate-spin" />
              </>
            ) : canSubmit ? (
              <>
                ПРОДОЛЖИТЬ ПО EMAIL <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                ПРОДОЛЖИТЬ ПО EMAIL <Lock className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
