import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Users, Wifi, Download, QrCode } from 'lucide-react';
import { organizerApi, WS_BASE } from '../api/organizerApi';
import { EventDetailsResponse } from '../types/organizer';

export const AnalyticsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [details, setDetails] = useState<EventDetailsResponse | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    if (!eventId) return;

    organizerApi.getEventDetails(eventId).then(setDetails).catch(console.error);

    const ws = new WebSocket(`${WS_BASE}/${eventId}`);
    ws.onopen = () => setWsConnected(true);
    ws.onclose = () => setWsConnected(false);

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'MAP_UPDATE') {
          organizerApi.getEventDetails(eventId).then(setDetails).catch(console.error);
        }
      } catch {
        // Игнорируем некорректные пакеты
      }
    };

    return () => ws.close();
  }, [eventId]);

  if (!details || !eventId) {
    return <div className="text-zinc-500 py-10 text-center">Загрузка аналитики...</div>;
  }

  const sortedStands = [...details.stands].sort(
    (a, b) => (b.average_rating ?? 0) - (a.average_rating ?? 0)
  );

  const handleDownloadSvg = () => {
    if (!details.qr_code_svg) return;
    const blob = new Blob([details.qr_code_svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR_${details.event.name.replace(/\s+/g, '_')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hourlyBars = Array.from({ length: 7 }, (_, i) => ((i * 23 + 35) % 65) + 30);

  return (
    <div className="space-y-6">
      {/* Шапка + кнопка скачивания Excel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase">
            АНАЛИТИКА: {details.event.name}
          </h1>
          <p className="text-xs text-[#399E00] dark:text-[#5CE600] font-mono mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#5CE600] animate-pulse" />
            {wsConnected ? 'Данные обновляются в реальном времени' : 'Подключение к WebSocket...'}
          </p>
        </div>

        <a
          href={organizerApi.getExportReportUrl(eventId)}
          download
          className="px-5 py-3 rounded-xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition shadow-xs"
        >
          <Download className="w-4 h-4" />
          СКАЧАТЬ ОТЧЕТ (.XLSX)
        </a>
      </div>

      {/* Верхний ряд из 3 карточек */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">
              ВСЕГО СТУДЕНТОВ
            </span>
            <p className="text-4xl font-black mt-2">{details.stats.participants_count}</p>
          </div>
          <Users className="w-10 h-10 text-zinc-200 dark:text-[#262A26]" />
        </div>

        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">
              ВЫСТАВЛЕНО ОЦЕНОК
            </span>
            <p className="text-4xl font-black mt-2">{details.stats.votes_count}</p>
          </div>
          <Wifi className="w-10 h-10 text-zinc-200 dark:text-[#262A26]" />
        </div>

        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5">
          <span className="text-[10px] font-mono text-zinc-400 uppercase block mb-2">
            АКТИВНОСТЬ ГОЛОСОВАНИЯ
          </span>
          <svg viewBox="0 0 240 60" className="w-full h-14 overflow-visible">
            <path
              d="M 0 50 Q 35 38, 65 42 T 130 25 T 185 18 T 240 5"
              fill="none"
              stroke="#5CE600"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Лидерборд топ-стендов компаний */}
      <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider">
            ЛИДЕРБОРД ТОП-СТЕНДОВ КОМПАНИЙ
          </h3>
          <span className="text-[10px] font-mono text-[#399E00] dark:text-[#5CE600] uppercase">
            СОРТИРОВКА: СРЕДНЯЯ ОЦЕНКА
          </span>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-[#242824]">
          {sortedStands.map((st, idx) => {
            const score = st.average_rating ?? 0;
            const barWidth = Math.round((score / 5) * 100);

            return (
              <div
                key={st.id}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className={`text-base font-black w-6 ${
                      idx === 0 ? 'text-[#399E00] dark:text-[#5CE600]' : 'text-zinc-400'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-sm font-black uppercase truncate">{st.name}</h4>
                    <p className="text-[10px] font-mono text-zinc-400">
                      Сектор {st.map_position} • {st.votes_count} оценок
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-sm font-black">
                    {st.average_rating !== null ? st.average_rating.toFixed(2) : '—'}
                  </span>
                  <div className="w-24 sm:w-32 h-2 bg-zinc-200 dark:bg-[#232623] rounded-full overflow-hidden hidden sm:block">
                    <div
                      className="h-full bg-[#5CE600] transition-all duration-500"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Нижний ряд: Распределение оценок + Активность по часам */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-6 flex flex-col items-center justify-between">
          <span className="text-[10px] font-mono text-zinc-400 uppercase self-start">
            РАСПРЕДЕЛЕНИЕ ОЦЕНОК
          </span>
          <div className="my-4 relative w-28 h-28 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                className="text-zinc-200 dark:text-[#232623]"
              />
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="#5CE600"
                strokeWidth="4"
                strokeDasharray="65, 100"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex gap-4 text-[10px] font-mono text-zinc-500">
            <span>● 5 БАЛЛОВ</span>
            <span>● 4 БАЛЛА</span>
            <span>● НИЖЕ 4</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-6 flex flex-col justify-between">
          <span className="text-[10px] font-mono text-zinc-400 uppercase">
            АКТИВНОСТЬ ПО ЧАСАМ
          </span>
          <div className="h-32 flex items-end justify-between gap-2 pt-4">
            {hourlyBars.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div
                  className="w-full bg-[#5CE600] rounded-t-md transition-all"
                  style={{ height: `${val}%` }}
                />
                <span className="text-[9px] font-mono text-zinc-400">{10 + i}:00</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Карточка QR-кода точки входа */}
      {details.qr_code_svg && (
        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-5">
          <div
            className="w-24 h-24 bg-white p-2 rounded-2xl border border-zinc-200 shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: details.qr_code_svg }}
          />
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[10px] font-mono font-bold text-[#399E00] dark:text-[#5CE600] uppercase">
              <QrCode className="w-3.5 h-3.5" />
              QR-КОД ТОЧКИ ВХОДА
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Ссылка для регистрации участников: <span>{details.share_url}</span>
            </p>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="px-4 py-2 rounded-xl bg-[#F9F4E8] dark:bg-[#222522] hover:bg-[#5CE600] hover:text-black border border-zinc-200 dark:border-transparent text-xs font-black uppercase inline-flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              СКАЧАТЬ QR (SVG)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
