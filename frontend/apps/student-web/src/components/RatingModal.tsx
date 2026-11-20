import React, { useState } from 'react';
import { X, ArrowRight, Sparkles } from 'lucide-react';
import { StandItem } from '../types/domain';

interface RatingModalProps {
  stand: StandItem;
  initialRating?: number;
  onClose: () => void;
  onSave: (rating: number) => void;
}

export const RatingModal: React.FC<RatingModalProps> = ({
  stand,
  initialRating,
  onClose,
  onSave,
}) => {
  const [selected, setSelected] = useState<number | null>(initialRating ?? null);

  const handleSave = () => {
    if (selected === null) return;
    onSave(selected);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#F6E7E5] dark:bg-[#161816] border border-[#383838]/20 dark:border-[#2A2E2A] rounded-3xl p-6 sm:p-8 relative shadow-2xl text-[#222422] dark:text-white">
        {/* Шапка */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onClose}
            className="text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white flex items-center gap-1.5 uppercase cursor-pointer"
          >
            <X className="w-4 h-4" />
            Назад
          </button>
          <span className="px-2.5 py-1 rounded-md bg-[#5CE600] dark:bg-[#5CE600]/15 text-black dark:text-[#5CE600] text-[10px] font-mono font-bold uppercase">
            {stand.position.sector}
          </span>
        </div>

        {/* Информация о стенде */}
        <div className="mb-8">
          <p className="text-xs font-mono text-zinc-500 mb-1">ID: {stand.position.code}</p>
          <h2 className="text-3xl font-black uppercase tracking-tight">
            {stand.name}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
            Оцени свой <span className="text-[#45B300] dark:text-[#5CE600] font-bold">вайб</span> от общения с компанией:
          </p>
        </div>

        {/* Выбор оценки 1-5 (белые кружки в светлой теме, как на макете) */}
        <div className="grid grid-cols-5 gap-3 mb-8">
          {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => {
            const isSelected = selected === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setSelected(num)}
                className={`aspect-square rounded-full flex items-center justify-center text-xl font-black transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#5CE600] text-black scale-110 shadow-[0_0_25px_rgba(92,230,0,0.6)]'
                    : 'bg-white dark:bg-[#222522] text-[#222422] dark:text-zinc-400 border border-zinc-300 dark:border-transparent hover:border-[#5CE600]'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        {/* Информационная плашка */}
        <div className="bg-[#383838] dark:bg-[#1E211E] border border-transparent dark:border-[#2A2E2A] rounded-2xl p-3.5 mb-6 flex items-start gap-3 text-white">
          <Sparkles className="w-5 h-5 text-[#5CE600] shrink-0 mt-0.5" />
          <p className="text-xs text-zinc-200 dark:text-zinc-400 leading-relaxed">
            Твоя оценка мгновенно обновит цвет сектора на интерактивной карте и поможет определить лучший стенд форума.
          </p>
        </div>

        {/* Кнопка сохранения */}
        <button
          type="button"
          disabled={selected === null}
          onClick={handleSave}
          className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
            selected !== null
              ? 'bg-[#5CE600] text-black hover:bg-[#6EFF0A] cursor-pointer shadow-[0_0_20px_rgba(92,230,0,0.3)]'
              : 'bg-zinc-300 dark:bg-[#232623] text-zinc-500 dark:text-zinc-600 cursor-not-allowed'
          }`}
        >
          СОХРАНИТЬ ОЦЕНКУ
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
