import { useAppStore } from '../store/useAppStore';

export default function ProfileScreen() {
  const { email, stands, logout } = useAppStore();

  // Реальный расчёт статистики из нашего стора
  const ratedCount = stands.filter(s => s.userRating !== undefined).length;
  const totalCount = 15; // Шкала на 15 стендов по макету
  const leftCount = totalCount - ratedCount;

  return (
    <div className="w-full max-w-md mx-auto pt-6 px-4 pb-28 font-sans text-white min-h-screen flex flex-col justify-between overflow-y-auto">
      
      <div className="space-y-6">
        {/* Заголовок строго по макету */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Профиль</h1>
          <p className="text-xs text-zinc-500 font-light">Твой форум карьеры</p>
        </div>

        {/* Профиль пользователя с кастомной зеленой иконкой */}
        <div className="flex items-center gap-4 py-2">
          <div className="w-14 h-14 rounded-full bg-[#1c1c1e] border border-zinc-800 flex items-center justify-center">
            <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#39ff14" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </div>
          <div className="space-y-0.5">
            <h3 className="text-base font-medium text-zinc-200">Студент</h3>
            <p className="text-xs text-zinc-500 font-light">Участник форума 2025</p>
          </div>
        </div>

        {/* Блок «Моя активность» */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Моя активность</h4>
          <div className="grid grid-cols-2 gap-3 relative">
            {/* Оценено стендов */}
            <div className="bg-[#1c1c1e] rounded-2xl p-4 border border-zinc-900/80 space-y-2 min-h-[90px] flex flex-col justify-between">
              <span className="block text-2xl font-bold text-[#39ff14]">{ratedCount}</span>
              <span className="block text-[11px] text-zinc-500 font-light leading-tight">Оценено стендов</span>
            </div>
            {/* Осталось посетить */}
            <div className="bg-[#1c1c1e] rounded-2xl p-4 border border-zinc-900/80 space-y-2 min-h-[90px] flex flex-col justify-between">
              <span className="block text-2xl font-bold text-zinc-100">{leftCount}</span>
              <span className="block text-[11px] text-zinc-500 font-light leading-tight">Осталось посетить</span>
            </div>
          </div>
        </div>

        {/* Блок «Настройки» с отдельными плашками под каждый пункт */}
        <div className="space-y-3 pt-2">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Настройки</h4>
          <div className="space-y-2.5">
            
            {/* Личные данные */}
            <button className="w-full bg-[#1c1c1e] border border-zinc-900/80 rounded-xl px-4 py-4 flex items-center justify-between hover:bg-zinc-800/20 transition-all group">
              <div className="flex items-center gap-3">
                <span className="text-zinc-500 group-hover:text-zinc-400">👤</span>
                <span className="text-xs font-medium text-zinc-300">Личные данные</span>
              </div>
              <span className="text-zinc-600 text-xs">&gt;</span>
            </button>

            {/* Уведомления */}
            <button className="w-full bg-[#1c1c1e] border border-zinc-900/80 rounded-xl px-4 py-4 flex items-center justify-between hover:bg-zinc-800/20 transition-all group">
              <div className="flex items-center gap-3">
                <span className="text-zinc-500 group-hover:text-zinc-400">🔔</span>
                <span className="text-xs font-medium text-zinc-300">Уведомления</span>
              </div>
              <span className="text-zinc-600 text-xs">&gt;</span>
            </button>

            {/* Помощь и поддержка */}
            <button className="w-full bg-[#1c1c1e] border border-zinc-900/80 rounded-xl px-4 py-4 flex items-center justify-between hover:bg-zinc-800/20 transition-all group">
              <div className="flex items-center gap-3">
                <span className="text-zinc-500 group-hover:text-zinc-400">❓</span>
                <span className="text-xs font-medium text-zinc-300">Помощь и поддержка</span>
              </div>
              <span className="text-zinc-600 text-xs">&gt;</span>
            </button>

            {/* Выйти из профиля */}
            <button 
              onClick={logout}
              className="w-full bg-[#1c1c1e] border border-zinc-900/80 rounded-xl px-4 py-4 flex items-center justify-between hover:bg-red-950/10 transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className="text-zinc-500 group-hover:text-red-400">📤</span>
                <span className="text-xs font-medium text-zinc-300 group-hover:text-red-400">Выйти из профиля</span>
              </div>
            </button>

          </div>
        </div>

      </div>

    </div>
  );
}
