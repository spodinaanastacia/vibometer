import { useState } from 'react';
import { useAppStore } from './store/useAppStore';
import MainScreen from './components/MainScreen';
import NavBar from './components/NavBar';
import RatingScreen from './components/RatingScreen';
import MapScreen from './components/MapScreen';
import ProfileScreen from './components/ProfileScreen';



export default function App() {
  const { currentScreen, registerStudent } = useAppStore();
  
  const [email, setEmail] = useState('');
  const [isPdChecked, setIsPdChecked] = useState(false);
  const [isNewsChecked, setIsNewsChecked] = useState(false);
  const [emailError, setEmailError] = useState('');

  const validateEmail = (input: string) => {
    if (!input) return 'Адрес электронной почты не указан';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(input)) return 'Некорректный формат электронной почты';
    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateEmail(email);
    if (error) {
      setEmailError(error);
      return;
    }
    setEmailError('');
    registerStudent(email);
  };

  return (
    <div className="min-h-screen bg-[#121212] select-none text-white">
      
      {/* ЭКРАН 01: РЕГИСТРАЦИЯ И ВХОД */}
      {currentScreen === 'REGISTRATION' && (
        <div className="min-h-screen flex flex-col justify-between p-6">
          <div className="w-full max-w-md mx-auto mt-16 space-y-12">
            <div className="text-center space-y-1">
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-100">Вайбометр</h1>
              <p className="text-xs text-zinc-500 uppercase tracking-wider">Студенческий module</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <div className={`flex items-center bg-[#1c1c1e] rounded-xl border transition-all ${
                  emailError ? 'border-red-500/80 ring-1 ring-red-500/30' : 'border-zinc-800 focus-within:border-zinc-700'
                }`}>
                  <span className="pl-4 text-zinc-500">
                    <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0l-7.5-4.615" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    placeholder="Электронная почта"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    className="w-full bg-transparent px-3 py-4 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none"
                  />
                </div>
                {emailError && (
                  <p className="absolute -bottom-5 left-1 text-[11px] text-red-500 font-light">{emailError}</p>
                )}
              </div>

              <div className="space-y-4 pt-2">
                <label className="flex items-start gap-3 cursor-pointer select-none group">
                  <div className="relative mt-0.5">
                    <input type="checkbox" checked={isPdChecked} onChange={(e) => setIsPdChecked(e.target.checked)} className="sr-only" />
                    <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${
                      isPdChecked ? 'bg-[#39ff14] border-[#39ff14]' : 'bg-[#1c1c1e] border-zinc-800 group-hover:border-zinc-700'
                    }`}>
                      {isPdChecked && (
                        <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="black" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className="text-[13px] text-zinc-400 font-light leading-tight">
                    * Я согласен на обработку персональных данных.{' '}
                    <a href="#consent" className="text-zinc-500 underline hover:text-zinc-300">Согласие</a>
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer select-none group">
                  <div className="relative mt-0.5">
                    <input type="checkbox" checked={isNewsChecked} onChange={(e) => setIsNewsChecked(e.target.checked)} className="sr-only" />
                    <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${
                      isNewsChecked ? 'bg-[#39ff14] border-[#39ff14]' : 'bg-[#1c1c1e] border-zinc-800 group-hover:border-zinc-700'
                    }`}>
                      {isNewsChecked && (
                        <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="black" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className="text-[13px] text-zinc-400 font-light leading-tight">
                    Хочу получать новости и приглашения
                  </span>
                </label>
              </div>
            </form>
          </div>

          <div className="w-full max-w-md mx-auto mb-6">
            <button
              onClick={handleSubmit}
              disabled={!isPdChecked}
              className={`w-full py-4 rounded-xl font-medium text-sm transition-all tracking-wide ${
                isPdChecked ? 'bg-[#2c2c2e] text-white hover:bg-[#3a3a3c]' : 'bg-[#1c1c1e] text-zinc-600 cursor-not-allowed'
              }`}
            >
              Продолжить
            </button>
          </div>
        </div>
      )}

      {/* ЭКРАН 02: ГЛАВНАЯ СТРАНИЦА МЕРОПРИЯТИЯ */}
      {currentScreen === 'MAIN' && <MainScreen />}

      {/* ЭКРАН 03: ОЦЕНКА ВЫБРАННОГО СТЕНДА */}
      {currentScreen === 'LEAVE_RATING' && <RatingScreen />}

      {/* ЗАГЛУШКИ ДЛЯ ОСТАЛЬНЫХ СТРАНИЦ */}
      {currentScreen === 'MAP' && <MapScreen />}
      {currentScreen === 'PROFILE' && <ProfileScreen />}

      {/* Нижнее меню навигации (не показываем только на экране входа) */}
      {currentScreen !== 'REGISTRATION' && <NavBar />}
    </div>
  );
}
