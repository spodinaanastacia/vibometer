import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar, MapPin, Sun, Moon } from 'lucide-react';
import { organizerApi } from '../api/organizerApi';
import { OrganizerEvent } from '../types/organizer';
import { useOrganizerStore } from '../store/useOrganizerStore';

const EVENT_COVERS = [
  '/images/future-tech.jpg',
  '/images/career-forum.jpg',
  '/images/archive-forum.jpg',
];

export const EventsPage: React.FC = () => {
  const { session, setSelectedEventId, theme, toggleTheme } = useOrganizerStore();
  const [events, setEvents] = useState<OrganizerEvent[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!session) {
      navigate('/login');
      return;
    }
    organizerApi.getEvents(session.organizerId).then(setEvents).catch(console.error);
  }, [session, navigate]);

  const handleManageEvent = (evId: string) => {
    setSelectedEventId(evId);
    navigate(`/event/${evId}/analytics`);
  };

  return (
    <div className="space-y-6">
      {/* Шапка с кнопкой "+ СОЗДАТЬ МЕРОПРИЯТИЕ" справа */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase">МОИ МЕРОПРИЯТИЯ</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Управляйте событиями и отслеживайте вайб участников в реальном времени
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="md:hidden p-2.5 rounded-xl bg-white dark:bg-[#191C19] border border-zinc-200 dark:border-[#2A2E2A] text-zinc-700 dark:text-[#5CE600] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => navigate('/events/new')}
            className="px-5 py-3 rounded-xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            СОЗДАТЬ МЕРОПРИЯТИЕ
          </button>
        </div>
      </div>

      {/* Сетка из 3 колонок */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((ev, index) => {
          const isCompleted = ev.status === 'Завершено';

          return (
            <div
              key={ev.id}
              className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl overflow-hidden flex flex-col shadow-xs dark:shadow-none"
            >
              {/* Обложка с бейджем статуса */}
              <div className="relative h-40 overflow-hidden bg-gradient-to-br from-[#243020] to-[#121612]">
                <img
                  src={EVENT_COVERS[index % EVENT_COVERS.length]}
                  alt={ev.name}
                  className={`w-full h-full object-cover ${isCompleted ? 'grayscale opacity-50' : ''}`}
                />
                <span
                  className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase ${
                    isCompleted
                      ? 'bg-zinc-800/80 text-zinc-300'
                      : 'bg-[#5CE600] text-black'
                  }`}
                >
                  {ev.status === 'Активно' ? 'СТАТУС: АКТИВНО' : `СТАТУС: ${ev.status}`}
                </span>
              </div>

              {/* Контент карточки */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="text-lg font-black uppercase line-clamp-1">{ev.name}</h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#399E00] dark:text-[#5CE600] shrink-0" />
                    <span className="truncate">{ev.location}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 dark:border-[#242824] flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {ev.date}
                  </span>

                  <button
                    onClick={() => handleManageEvent(ev.id)}
                    className="px-4 py-2 rounded-lg bg-[#5CE600] hover:bg-[#6EFF0A] dark:bg-[#242824] dark:hover:bg-[#5CE600] text-black dark:text-white dark:hover:text-black text-[11px] font-black uppercase transition cursor-pointer"
                  >
                    УПРАВЛЯТЬ
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Пунктирная карточка "+ ДОБАВИТЬ СОБЫТИЕ" */}
        <button
          onClick={() => navigate('/events/new')}
          className="min-h-[280px] rounded-3xl border-2 border-dashed border-zinc-300 dark:border-[#2C302C] hover:border-[#5CE600] flex flex-col items-center justify-center gap-3 text-zinc-400 hover:text-[#399E00] dark:hover:text-[#5CE600] transition cursor-pointer p-6"
        >
          <div className="w-12 h-12 rounded-full bg-zinc-200/70 dark:bg-[#1E211E] flex items-center justify-center">
            <Plus className="w-6 h-6" />
          </div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider">
            ДОБАВИТЬ СОБЫТИЕ
          </span>
        </button>
      </div>
    </div>
  );
};
