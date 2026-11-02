import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export default function RatingScreen() {
  const { stands, selectedStandId, setUserRating, setScreen } = useAppStore();
  
  const currentStand = stands.find(s => s.id === selectedStandId);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  if (!currentStand) {
    return (
      <div className="min-h-screen bg-[#121212] text-white flex flex-col justify-center items-center p-6">
        <p className="text-zinc-400 text-sm">Стенд не выбран или не найден.</p>
        <button onClick={() => setScreen('MAIN')} className="mt-4 text-[#39ff14] text-xs underline">
          Вернуться на главную
        </button>
      </div>
    );
  }

  const handleSave = () => {
    if (selectedRating !== null) {
      setUserRating(currentStand.id, selectedRating);
      setScreen('MAIN');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto pt-6 px-4 pb-28 font-sans text-white min-h-screen flex flex-col justify-between overflow-y-auto">
      
      {/* Верхний контент */}
      <div className="flex-1 flex flex-col justify-center my-auto space-y-8">
        {/* Кнопка Назад */}
        <button 
          onClick={() => setScreen('MAIN')}
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 transition-all self-start"
        >
          <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
          Назад
        </button>

        {/* Название компании */}
        <div className="text-center space-y-1">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-100">{currentStand.name}</h1>
          <p className="text-xs text-zinc-500 font-light">{currentStand.position}</p>
        </div>

        {/* Блок шкалы оценок */}
        <div className="text-center space-y-6 px-2">
          <p className="text-sm font-medium text-zinc-300">
            Оцени свой вайб. Насколько тебе понравилась компания?
          </p>

          <div className="flex justify-between items-center gap-2 max-w-xs mx-auto">
            {[1, 2, 3, 4, 5].map((score) => {
              const isSelected = selectedRating === score;
              return (
                <button
                  key={score}
                  type="button"
                  onClick={() => setSelectedRating(score)}
                  className={`w-12 h-12 rounded-full font-semibold text-base transition-all duration-200 flex items-center justify-center ${
                    isSelected
                      ? 'bg-[#39ff14] text-black shadow-[0_0_15px_rgba(57,255,20,0.5)] scale-105'
                      : 'bg-[#1c1c1e] text-zinc-400 border border-zinc-800/60 active:scale-95'
                  }`}
                >
                  {score}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between items-center text-[10px] text-zinc-600 font-light px-1 max-w-xs mx-auto">
            <span>Совсем не понравилось</span>
            <span>Очень понравилось</span>
          </div>
        </div>
      </div>

      {/* Фиксированная или прижатая к низу кнопка сохранения */}
      <div className="w-full mt-6 pb-4">
        <button
          onClick={handleSave}
          disabled={selectedRating === null}
          className={`w-full py-4 rounded-xl font-bold text-sm transition-all tracking-wide shadow-sm ${
            selectedRating !== null
              ? 'bg-[#39ff14] text-black hover:bg-emerald-400 active:scale-[0.99]'
              : 'bg-[#1c1c1e] text-zinc-600 cursor-not-allowed border border-zinc-900'
          }`}
        >
          Сохранить оценку
        </button>
      </div>

    </div>
  );
}