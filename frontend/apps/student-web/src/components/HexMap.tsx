import React, { useState } from 'react';
import { Code2, Landmark, Cloud, Glasses, Zap, Cpu } from 'lucide-react';
import { StandItem } from '../types/domain';

interface HexMapProps {
  stands: StandItem[];
  searchQuery: string;
  onSelectStand: (stand: StandItem) => void;
}

const StandIcon: React.FC<{ type: StandItem['logoType'] }> = ({ type }) => {
  const cls = 'w-6 h-6';
  switch (type) {
    case 'code': return <Code2 className={cls} />;
    case 'bank': return <Landmark className={cls} />;
    case 'cloud': return <Cloud className={cls} />;
    case 'vr': return <Glasses className={cls} />;
    case 'flash': return <Zap className={cls} />;
    case 'cpu': return <Cpu className={cls} />;
  }
};

export const HexMap: React.FC<HexMapProps> = ({ stands, searchQuery, onSelectStand }) => {
  const [hoveredStand, setHoveredStand] = useState<StandItem | null>(null);

  const rows = Array.from({ length: 4 }, (_, i) => i + 1);
  const cols = Array.from({ length: 4 }, (_, i) => i + 1);

  const getStandAt = (r: number, c: number) =>
    stands.find((s) => s.position.row === r && s.position.col === c);

  const getHexStyle = (stand?: StandItem) => {
    if (!stand) {
      return 'bg-[#DDF5D2] dark:bg-[#191C19] text-transparent dark:text-zinc-700';
    }

    const matchesSearch =
      searchQuery.trim() === '' ||
      stand.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stand.position.sector.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) {
      return 'bg-white/60 dark:bg-[#1E221E] text-zinc-400 opacity-40';
    }

    if (stand.avgRating === null) {
      return 'bg-white dark:bg-[#2B332B] text-[#141514] dark:text-white hover:bg-zinc-50 dark:hover:bg-[#384438] cursor-pointer shadow-xs';
    }
    if (stand.avgRating >= 4.5) {
      return 'bg-[#5CE600] text-black shadow-[0_0_25px_rgba(92,230,0,0.45)] cursor-pointer';
    }
    if (stand.avgRating >= 3.5) {
      return 'bg-[#8CEB52] dark:bg-[#358500] text-black dark:text-white cursor-pointer';
    }
    return 'bg-[#B8F296] dark:bg-[#224A08] text-black dark:text-zinc-200 cursor-pointer';
  };

  return (
    <div className="relative flex flex-col items-center justify-center py-6 overflow-x-auto">
      <div className="space-y-[-14px]">
        {rows.map((r) => (
          <div
            key={r}
            className={`flex gap-2 ${r % 2 === 1 ? 'translate-x-8 sm:translate-x-10' : ''}`}
          >
            {cols.map((c) => {
              const stand = getStandAt(r, c);
              return (
                <div
                  key={`${r}-${c}`}
                  onMouseEnter={() => stand && setHoveredStand(stand)}
                  onMouseLeave={() => setHoveredStand(null)}
                  onClick={() => stand && onSelectStand(stand)}
                  className={`w-16 h-18 sm:w-20 sm:h-22 hex-clip flex flex-col items-center justify-center transition-all duration-200 select-none ${getHexStyle(
                    stand
                  )}`}
                >
                  {stand && (
                    <>
                      <StandIcon type={stand.logoType} />
                      <span className="text-[9px] font-mono font-bold mt-1 uppercase tracking-tighter">
                        {stand.position.code}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {hoveredStand && (
        <div className="mt-6 bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#5CE600]/60 rounded-2xl p-4 w-full max-w-xs shadow-lg text-[#141514] dark:text-white">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono font-bold text-[#399E00] dark:text-[#5CE600] uppercase">
                {hoveredStand.position.sector}
              </span>
              <h4 className="text-base font-black uppercase">
                СТЕНД: {hoveredStand.name}
              </h4>
            </div>
            <span className="text-xs font-mono font-bold bg-[#E5F7DC] dark:bg-[#5CE600]/20 text-[#287A00] dark:text-[#5CE600] px-2 py-0.5 rounded">
              Вайб: {hoveredStand.avgRating ? `${hoveredStand.avgRating.toFixed(1)} / 5` : 'Нет оценок'}
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">{hoveredStand.tagline}</p>
          <button
            onClick={() => onSelectStand(hoveredStand)}
            className="mt-3 w-full py-2 rounded-xl bg-[#5CE600] text-black text-xs font-black uppercase cursor-pointer"
          >
            Оценить стенд
          </button>
        </div>
      )}
    </div>
  );
};
