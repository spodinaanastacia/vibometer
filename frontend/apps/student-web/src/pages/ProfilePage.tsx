import React, { useEffect, useState } from 'react';
import { Sun, Moon, Save, CheckCircle2, Loader2, Mail, ArrowRight, Lock } from 'lucide-react';
import { useStudentStore } from '../store/useStudentStore';
import { studentApi, getYandexAuthUrl } from '../api/studentApi';

export const ProfilePage: React.FC = () => {
  const { profile, setDirectProfile, updateProfile, toggleTheme, theme } = useStudentStore();

  const [regEmail, setRegEmail] = useState('');
  const [pdConsent, setPdConsent] = useState(false);
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [regError, setRegError] = useState('');

  const [email, setEmail] = useState(profile?.email ?? '');
  const [lastName, setLastName] = useState(profile?.lastName ?? '');
  const [firstName, setFirstName] = useState(profile?.firstName ?? '');
  const [middleName, setMiddleName] = useState(profile?.middleName ?? '');
  const [emailVerified, setEmailVerified] = useState(profile?.emailVerified ?? false);

  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!profile?.id) return;
    studentApi
      .getProfile(profile.id)
      .then((data) => {
        setEmail(data.email);
        setLastName(data.last_name ?? '');
        setFirstName(data.first_name ?? '');
        setMiddleName(data.middle_name ?? '');
        setEmailVerified(data.email_verified);
        updateProfile({
          email: data.email,
          lastName: data.last_name ?? '',
          firstName: data.first_name ?? '',
          middleName: data.middle_name ?? '',
        });
      })
      .catch(() => {});
  }, [profile?.id, updateProfile]);

  const handleDirectRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim());
    if (!isValid) {
      setRegError('Укажите корректный адрес электронной почты');
      return;
    }
    if (!pdConsent) return;

    setIsRegistering(true);
    setRegError('');

    try {
      const created = await studentApi.registerDirect(regEmail.trim(), newsletterConsent);
      setDirectProfile({
        id: created.id,
        email: created.email,
        emailVerified: created.email_verified,
        firstName: created.first_name ?? '',
        lastName: created.last_name ?? '',
        middleName: created.middle_name ?? '',
        newsletterConsent,
      });
      setEmail(created.email);
      setLastName(created.last_name ?? '');
      setFirstName(created.first_name ?? '');
      setMiddleName(created.middle_name ?? '');
      setEmailVerified(created.email_verified);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Ошибка регистрации');
    } finally {
      setIsRegistering(false);
    }
  };

  if (!profile) {
    const isRegEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim());
    const canRegister = isRegEmailValid && pdConsent && !isRegistering;

    return (
      <div className="max-w-md mx-auto py-6 space-y-6">
        <div className="flex justify-end md:hidden dark:md:flex">
          <button
            onClick={toggleTheme}
            title="Сменить тему"
            className="p-3 rounded-2xl bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] text-[#141514] dark:text-white transition cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-[#5CE600]" />
            ) : (
              <Moon className="w-5 h-5 text-zinc-700" />
            )}
          </button>
        </div>

        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-6 sm:p-8 shadow-md dark:shadow-2xl text-[#141514] dark:text-white">
          <div className="mb-6 text-center">
            <span className="text-[10px] font-mono font-bold text-[#399E00] dark:text-[#5CE600] uppercase tracking-widest">
              ЛИЧНЫЙ КАБИНЕТ УЧАСТНИКА
            </span>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">
              Вход в профиль
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
              Авторизуйтесь через Яндекс ID, чтобы автоматически подтвердить почту и заполнить ФИО.
            </p>
          </div>

          <form onSubmit={handleDirectRegister} className="space-y-5">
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

            <button
              type="button"
              disabled={!pdConsent || isRegistering}
              onClick={() => {
                window.location.href = getYandexAuthUrl({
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

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-zinc-200 dark:border-[#2A2E2A]" />
              <span className="shrink mx-3 text-[10px] font-mono uppercase text-zinc-400">
                или без подтверждения
              </span>
              <div className="flex-grow border-t border-zinc-200 dark:border-[#2A2E2A]" />
            </div>

            <div>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value);
                    setRegError('');
                  }}
                  placeholder="email@domain.com"
                  className="w-full bg-white dark:bg-[#1E211E] border border-zinc-300 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#141514] dark:text-white placeholder:text-zinc-400 outline-none transition"
                />
              </div>
              {regError && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-2 bg-red-50 dark:bg-red-500/20 px-3 py-2 rounded-lg">
                  {regError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={!canRegister}
              className={`w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition ${
                canRegister
                  ? 'bg-[#5CE600] text-black hover:bg-[#6EFF0A] cursor-pointer shadow-sm'
                  : 'bg-zinc-100 dark:bg-[#232623] text-zinc-400 dark:text-zinc-600 border border-zinc-200 dark:border-transparent cursor-not-allowed'
              }`}
            >
              {isRegistering ? (
                <>
                  СОЗДАНИЕ... <Loader2 className="w-4 h-4 animate-spin" />
                </>
              ) : canRegister ? (
                <>
                  СОЗДАТЬ ПО EMAIL <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  СОЗДАТЬ ПО EMAIL <Lock className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');
    setSavedNotice(false);

    try {
      const updated = await studentApi.updateProfile(profile.id, {
        email,
        lastName,
        firstName,
        middleName,
      });

      updateProfile({
        email: updated.email,
        lastName: updated.last_name ?? '',
        firstName: updated.first_name ?? '',
        middleName: updated.middle_name ?? '',
      });
      setEmailVerified(updated.email_verified);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Не удалось сохранить изменения');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center justify-between md:hidden dark:md:flex">
        <div>
          <span className="text-[10px] font-mono font-bold text-[#399E00] dark:text-[#5CE600] uppercase tracking-widest">
            PERSONAL DATABASE UPDATE
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase mt-0.5 text-[#141514] dark:text-white">
            МОЙ ПРОФИЛЬ
          </h1>
        </div>

        <button
          onClick={toggleTheme}
          title="Сменить тему"
          className="p-3 rounded-2xl bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] hover:border-[#5CE600] text-[#141514] dark:text-white transition cursor-pointer shadow-xs dark:shadow-none"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-[#5CE600]" />
          ) : (
            <Moon className="w-5 h-5 text-zinc-700" />
          )}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
            EMAIL_ADDRESS
          </label>
          <div className="relative flex items-center">
            <input
              type="email"
              disabled={emailVerified}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white dark:bg-[#1E211E] border border-zinc-300 dark:border-[#2E332E] focus:border-[#5CE600] disabled:opacity-60 rounded-xl py-3.5 pl-4 pr-36 text-sm text-[#141514] dark:text-white outline-none shadow-2xs dark:shadow-none"
            />
            <span
              className={`absolute right-2.5 px-2.5 py-1 rounded-md text-[9px] font-mono font-bold uppercase flex items-center gap-1 ${
                emailVerified
                  ? 'bg-[#5CE600] text-black'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-transparent'
              }`}
            >
              {emailVerified ? (
                <>
                  <CheckCircle2 className="w-3 h-3" /> ПОДТВЕРЖДЕН
                </>
              ) : (
                'НЕ ПОДТВЕРЖДЕН'
              )}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
            LAST_NAME
          </label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Введите фамилию"
            className="w-full bg-white dark:bg-[#1E211E] border border-zinc-300 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3.5 px-4 text-sm text-[#141514] dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none shadow-2xs dark:shadow-none"
          />
        </div>

        <div>
          <label className="block text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
            FIRST_NAME
          </label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Введите имя"
            className="w-full bg-white dark:bg-[#1E211E] border border-zinc-300 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3.5 px-4 text-sm text-[#141514] dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none shadow-2xs dark:shadow-none"
          />
        </div>

        <div>
          <label className="block text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
            MIDDLE_NAME
          </label>
          <input
            type="text"
            value={middleName}
            onChange={(e) => setMiddleName(e.target.value)}
            placeholder="Введите отчество"
            className="w-full bg-white dark:bg-[#1E211E] border border-zinc-300 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3.5 px-4 text-sm text-[#141514] dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none shadow-2xs dark:shadow-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full mt-2 py-4 rounded-2xl bg-[#5CE600] hover:bg-[#6EFF0A] disabled:opacity-60 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              СОХРАНЕНИЕ...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              СОХРАНИТЬ ИЗМЕНЕНИЯ ПРОФИЛЯ
            </>
          )}
        </button>

        <p className="text-center text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
          Все личные данные зашифрованы по протоколу AES-256 • ID: {profile.sessionCode}
        </p>

        {errorMsg && (
          <p className="text-center text-xs font-bold text-red-500">{errorMsg}</p>
        )}

        {savedNotice && (
          <p className="text-center text-xs font-bold text-[#399E00] dark:text-[#5CE600]">
            ✓ Изменения успешно сохранены в базе данных!
          </p>
        )}
      </form>
    </div>
  );
};
