import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

// Геометрические константы для правильного расчета координат гексагонов
const HEX_RADIUS = 35; 
const HEX_WIDTH = Math.sqrt(3) * HEX_RADIUS; // ~60.6
const HEX_HEIGHT = 2 * HEX_RADIUS; // 70

interface HexData {
  id: string;
  q: number; // Координата по колонке
  r: number; // Координата по строке
  label: string;
  standId?: string; // Привязка к стенду из нашего стора
  isHighlighted?: boolean;
}

export default function MapScreen() {
  const { stands, selectStand, setScreen } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'HIGH' | 'FREE'>('ALL');

  // Строим сетку гексагонов строго по форме из макета (ромбовидная / сотовая структура)
  const hexGrid: HexData[] = [
    { id: 'h1', q: 0, r: 0, label: 'СБЕР', standId: '2' }, 
    { id: 'h2', q: 1, r: 0, label: 'B' },
    { id: 'h3', q: 2, r: 0, label: 'C' },
    { id: 'h4', q: 0, r: 1, label: 'ЦФТ', standId: '1' },
    { id: 'h5', q: 1, r: 1, label: 'МТС', standId: '4' },
    { id: 'h6', q: 2, r: 1, label: 'F' },
    { id: 'h7', q: 0, r: 2, label: 'G' },
    { id: 'h8', q: 1, r: 2, label: 'Т-Б' },
    { id: 'h9', q: 2, r: 2, label: 'I' },
    { id: 'h10', q: 0, r: 3, label: 'Яндекс', standId: '3' },
    { id: 'h11', q: 1, r: 3, label: 'Альфа' },
    { id: 'h12', q: 2, r: 3, label: 'ОЗОН' },
    { id: 'h13', q: 1, r: 4, label: 'L' },
    { id: 'h14', q: 2, r: 4, label: 'Х5' },
  ];

  // Функция перевода сеточных координат (q, r) в пиксели (x, y) для SVG
  const getHexCoords = (q: number, r: number) => {
    // Смещение нечетных строк для шахматного порядка гексагонов
    const x = q * HEX_WIDTH + (r % 2 === 0 ? 0 : HEX_WIDTH / 2) + 60;
    const y = r * HEX_HEIGHT * 0.75 + 50;
    return { x, y };
  };

  // Генерация точек для отрисовки правильного шестиугольника
  const calculatePoints = (x: number, y: number, r: number) => {
    const points = [];
    for (let i = 0; i < 6; i++) {
      const angleDeg = 60 * i - 30; // Поворачиваем гексагон углом вверх
      const angleRad = (Math.PI / 180) * angleDeg;
      points.push(`${x + r * Math.cos(angleRad)},${y + r * Math.sin(angleRad)}`);
    }
    return points.join(' ');
  };

  const handleHexClick = (hex: HexData) => {
    if (hex.standId) {
      selectStand(hex.standId);
      setScreen('LEAVE_RATING'); // При тапе на компанию перекидываем на оценку
    }
  };

  return (
    <div className="w-full max-w-md mx-auto pt-6 px-4 pb-28 font-sans text-white min-h-screen flex flex-col">
      
      {/* Заголовок */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Карта</h1>
        <p className="text-xs text-zinc-500 font-light">Форум карьеры 2025, зал А</p>
      </div>

      {/* Поиск */}
      <div className="relative mb-4">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
          <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.603 10.603Z" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Найти стенд или компанию"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#1c1c1e] text-xs text-zinc-200 placeholder-zinc-600 pl-10 pr-4 py-3.5 rounded-xl border border-zinc-900 focus:outline-none focus:border-zinc-800"
        />
      </div>

      {/* Фильтры-Теги строго по макету */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveFilter(activeFilter === 'HIGH' ? 'ALL' : 'HIGH')}
          className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
            activeFilter === 'HIGH' 
              ? 'bg-[#39ff14] text-black font-semibold' 
              : 'bg-[#1c1c1e] text-zinc-400 border border-zinc-800'
          }`}
        >
          Высокий рейтинг
        </button>
        <button
          onClick={() => setActiveFilter(activeFilter === 'FREE' ? 'ALL' : 'FREE')}
          className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
            activeFilter === 'FREE' 
              ? 'bg-[#39ff14] text-black font-semibold' 
              : 'bg-[#1c1c1e] text-zinc-400 border border-zinc-800'
          }`}
        >
          Свободные
        </button>
      </div>

      {/* Интерактивная SVG Карта */}
      <div className="flex-1 bg-[#161618] border border-zinc-900 rounded-2xl flex items-center justify-center p-2 relative overflow-hidden shadow-inner min-h-[340px]">
        <svg 
          viewBox="0 0 260 340" 
          className="w-full h-full max-h-[330px] select-none"
        >
          {hexGrid.map((hex) => {
            const { x, y } = getHexCoords(hex.q, hex.r);
            const points = calculatePoints(x, y, HEX_RADIUS - 2); // Небольшой зазор между ячейками

            // Ищем реальную оценку стенда в сторе для закрашивания ячейки
            const linkedStand = stands.find(s => s.id === hex.standId);
            const hasUserRating = linkedStand?.userRating !== undefined;

            // Логика расцветки ячеек по ТЗ и дизайну
            let hexColor = 'fill-[#242426] stroke-[#323236]'; // Дефолтный серый гексагон
            let textColor = 'fill-zinc-600';

            if (hex.isHighlighted) {
              hexColor = 'fill-[#39ff14] stroke-[#39ff14]'; // Яркий неоновый
              textColor = 'fill-black font-bold';
            } else if (hasUserRating) {
              hexColor = 'fill-[#1e5212] stroke-[#39ff14]/40'; // Оцененные текущим пользователем — темно-зеленый
              textColor = 'fill-emerald-300 font-medium';
            } else if (hex.standId) {
              hexColor = 'fill-[#2c2c2e] stroke-zinc-700'; // Доступные для оценки компании
              textColor = 'fill-zinc-300 font-medium';
            }

            // Простая фильтрация по поисковому запросу
            const matchesSearch = hex.label.toLowerCase().includes(searchQuery.toLowerCase());
            const opacityClass = searchQuery && !matchesSearch ? 'opacity-20' : 'opacity-100';

            return (
              <g 
                key={hex.id} 
                onClick={() => handleHexClick(hex)}
                className={`transition-all duration-200 ${hex.standId ? 'cursor-pointer hover:brightness-125' : ''} ${opacityClass}`}
              >
                {/* Отрендеренный шестиугольник */}
                <polygon 
                  points={points} 
                  className={`${hexColor} transition-colors duration-300`}
                  strokeWidth="1.5"
                />
                {/* Текст внутри шестиугольника */}
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  className={`${textColor} text-[10px] tracking-tight pointer-events-none select-none`}
                >
                  {hex.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

    </div>
  );
}
