import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, ArrowRight, Lock } from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { EventItem, EventStatus } from '../types/domain';

export const ShowcasePage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as 'ALL' | EventStatus) || 'ALL';
  const [filter, setFilter] = useState<'ALL' | EventStatus>(initialTab);

  const navigate = useNavigate();

  useEffect(() => {
    studentApi.getEvents().then(setEvents);
  }, []);

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab') as 'ALL' | EventStatus | null;
    if (tabFromUrl && ['ALL', 'ACTIVE', 'UPCOMING', 'COMPLETED'].includes(tabFromUrl)) {
      setFilter(tabFromUrl);
    }
  }, [searchParams]);

  const handleFilterChange = (newFilter: 'ALL' | EventStatus) => {
    setFilter(newFilter);
    if (newFilter === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: newFilter });
    }
  };

  const filteredEvents = events.filter((e) => (filter === 'ALL' ? true : e.status === filter));

  const tabs: { key: 'ALL' | EventStatus; label: string }[] = [
    { key: 'ALL', label: 'Все' },
    { key: 'ACTIVE', label: 'Текущие' },
    { key: 'UPCOMING', label: 'Предстоящие' },
    { key: 'COMPLETED', label: 'Завершенные' },
  ];

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <span className="text-xs font-mono text-[#48B800] dark:text-[#5CE600] font-bold tracking-widest uppercase">
          ВИТРИНА МЕРОПРИЯТИЙ
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight uppercase mt-1 text-[#222422] dark:text-white">
          ВАЙБОМЕТР
        </h1>
      </div>

      {/* Табы фильтрации */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleFilterChange(tab.key)}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
              filter === tab.key
                ? 'bg-[#5CE600] text-black'
                : 'bg-[#383838] dark:bg-[#191C19] text-zinc-200 dark:text-zinc-400 hover:text-white border border-transparent dark:border-[#2A2E2A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Сетка карточек мероприятий */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => {
          const isActive = event.status === 'ACTIVE';
          return (
            <div
              key={event.id}
              onClick={() => navigate(`/event/${event.id}`)}
              className="group bg-[#383838] dark:bg-[#161816] border border-[#4A4A4A] dark:border-[#262A26] hover:border-[#5CE600] rounded-3xl overflow-hidden flex flex-col cursor-pointer transition-all text-white shadow-lg dark:shadow-none"
            >
              {/* Баннер с бейджем статуса */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={event.bannerUrl}
                  alt={event.name}
                  className={`w-full h-full object-cover transition duration-500 group-hover:scale-105 ${
                    !isActive ? 'grayscale opacity-50' : ''
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#383838] dark:from-[#161816] via-transparent to-black/40" />

                <span
                  className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                    isActive
                      ? 'bg-[#5CE600] text-black'
                      : event.status === 'UPCOMING'
                      ? 'bg-amber-500/30 text-amber-200 border border-amber-400/40'
                      : 'bg-black/60 text-zinc-300'
                  }`}
                >
                  {isActive ? '• ТЕКУЩЕЕ' : event.status === 'UPCOMING' ? 'ПРЕДСТОЯЩЕЕ' : 'ЗАВЕРШЕНО'}
                </span>
              </div>

              {/* Контент карточки */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#5CE600] mb-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{event.date}</span>
                </div>

                <h2 className="text-xl font-black text-white group-hover:text-[#5CE600] transition">
                  {event.name}
                </h2>
                <p className="text-xs text-zinc-300 dark:text-zinc-400 mt-2 line-clamp-2 flex-1">
                  {event.description}
                </p>

                <div className="mt-5 pt-4 border-t border-white/10 dark:border-[#242824] flex items-center justify-between">
                  {isActive ? (
                    <span className="w-full py-2.5 px-4 rounded-xl bg-[#5CE600] text-black font-black text-xs uppercase flex items-center justify-center gap-2">
                      ПЕРЕЙТИ К СОБЫТИЮ
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  ) : (
                    <span className="w-full py-2.5 px-4 rounded-xl bg-[#2A2A2A] dark:bg-[#202320] text-zinc-300 dark:text-zinc-400 font-bold text-xs uppercase flex items-center justify-center gap-2">
                      <Lock className="w-3.5 h-3.5" />
                      ПОДРОБНЕЕ
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
