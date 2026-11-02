import { useAppStore } from '../store/useAppStore';

export default function MainScreen() {
  const { stands, selectStand, setScreen } = useAppStore();

  // Считаем прогресс оцененных стендов
  const ratedCount = stands.filter(s => s.userRating !== undefined).length;
  const totalCount = 15; // По дизайну хардкодим общую шкалу 15

  const handleEvaluate = (standId: string) => {
    selectStand(standId);
    setScreen('LEAVE_RATING'); // Переключаем на экран оценки
  };

   // Функция для рендера маленьких звездочек у оцененного стенда
  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1 mt-1">
        <span className="text-xs text-zinc-400 mr-1">Ваша оценка: {rating}</span>
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            xmlns="http://w3.org"
            viewBox="0 0 24 24"
            fill={star <= rating ? '#39ff14' : 'none'}
            stroke={star <= rating ? '#39ff14' : '#52525b'}
            className="w-3.5 h-3.5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499c.151-.326.621-.326.772 0l2.035 4.397a.45.45 0 0 0 .34.316l4.743.684c.361.052.505.501.243.756l-3.433 3.342a.45.45 0 0 0-.13.398l.81 4.721c.061.357-.313.629-.631.46L12.18 16.24a.45.45 0 0 0-.42 0l-4.23 2.22c-.318.168-.692-.104-.632-.46l.81-4.722a.45.45 0 0 0-.13-.398L4.17 11.45c-.263-.255-.119-.704.243-.756l4.743-.684a.45.45 0 0 0 .34-.316l2.035-4.397ZM9 10.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
          </svg>
        ))}
      </div>
    );
  };

 
  return (
    <div className="w-full max-w-md mx-auto pt-8 px-4 pb-24 font-sans text-white">
      
      {/* Шапка Мероприятия */}
      <div className="space-y-3 mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Форум карьеры 2025</h1>
        
        <div className="space-y-1.5 text-xs text-zinc-500 font-light">
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-400">●</span> Сегодня, 10:00–18:00
          </div>
          <div className="flex items-center gap-1.5">
            <span>📍</span> Главный корпус — зал А
          </div>
        </div>
      </div>

      {/* Прогресс-бар оцененных стендов */}
      <div className="bg-[#1c1c1e] rounded-xl p-4 border border-zinc-900 mb-6 space-y-2.5">
        <div className="flex justify-between items-center text-xs">
          <span className="text-zinc-400 font-medium">Оценено стендов</span>
          <span className="text-[#39ff14] font-semibold tracking-wider">{ratedCount}/{totalCount}</span>
        </div>
        <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-[#39ff14] h-full rounded-full transition-all duration-500"
            style={{ width: `${(ratedCount / totalCount) * 100}%` }}
          />
        </div>
      </div>

      {/* Список Стендов */}
      <div className="space-y-4">
        {stands.map((stand) => {
          const isRated = stand.userRating !== undefined;

          return (
            <div 
              key={stand.id} 
              className="bg-[#1c1c1e] rounded-xl p-4 border border-zinc-900/60 flex flex-col justify-between space-y-4"
            >
              <div className="flex justify-between items-start">
                {/* Логотип-заглушка и инфо */}
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-sm text-zinc-400 uppercase">
                    {stand.name.slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-200">{stand.name}</h3>
                    <p className="text-[11px] text-zinc-500 font-light mt-0.5">{stand.position}</p>
                  </div>
                </div>

                {/* Кнопка или Оценка в зависимости от статуса */}
                {!isRated && (
                  <button
                    onClick={() => handleEvaluate(stand.id)}
                    className="bg-[#39ff14] text-black text-xs font-semibold px-4 py-2 rounded-lg hover:bg-emerald-400 active:scale-[0.97] transition-all"
                  >
                    Оценить
                  </button>
                )}
              </div>

              {/* Описание стенда */}
              <p className="text-xs text-zinc-400 font-light leading-relaxed">
                {stand.description}
              </p>

              {/* Если оценено — выводим звезды внизу карточки по дизайну */}
              {isRated && renderStars(stand.userRating!)}
            </div>
          );
        })}
      </div>

    </div>
  );
}
