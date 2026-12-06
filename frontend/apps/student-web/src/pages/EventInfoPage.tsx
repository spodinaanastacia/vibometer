import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, ArrowRight, Lock, Loader2 } from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { EventItem } from '../types/domain';
import { useStudentStore } from '../store/useStudentStore';

export const EventInfoPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const navigate = useNavigate();
  const { profile, eventRegistrations, setBackendAuth } = useStudentStore();

  useEffect(() => {
    if (eventId) {
      studentApi.getEventById(eventId).then((res) => setEvent(res ?? null));
    }
  }, [eventId]);

  if (!event) {
    return <div className="text-zinc-500 py-10 text-center">Загрузка мероприятия...</div>;
  }

  const isActive = event.status === 'ACTIVE';
  const isAlreadyJoined = Boolean(eventRegistrations[event.id]);

  const handleAction = async () => {
    if (!isActive || isJoining) return;

    // 1. Если уже привязан к этому событию — сразу открываем стенды
    if (isAlreadyJoined) {
      navigate(`/event/${event.id}/stands`);
      return;
    }

    // 2. Если пользователь уже зарегистрирован через вкладку "Мой профиль" — привязываем автоматически без формы
    if (profile?.email) {
      setIsJoining(true);
      try {
        const authData = await studentApi.authStudent(
          event.id,
          profile.email,
          profile.newsletterConsent
        );
        setBackendAuth({
          studentId: authData.student_id,
          eventStudentId: authData.event_student_id,
          email: authData.email,
          newsletterConsent: profile.newsletterConsent,
          eventId: event.id,
        });
        navigate(`/event/${event.id}/stands`);
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Не удалось присоединиться к мероприятию');
      } finally {
        setIsJoining(false);
      }
      return;
    }

    // 3. Если совсем новый пользователь — отправляем на форму регистрации
    navigate(`/event/${event.id}/register`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-xs font-mono font-bold text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white uppercase cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к витрине
        </button>

        <span
          className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase ${
            isActive
              ? 'bg-[#5CE600] text-black'
              : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-transparent'
          }`}
        >
          {isActive ? 'ДОСТУПНО' : '• ДОСТУП ОГРАНИЧЕН'}
        </span>
      </div>

      <div className="bg-white dark:bg-transparent border border-zinc-200 dark:border-transparent rounded-3xl p-4 sm:p-6 space-y-6 text-[#141514] dark:text-white shadow-sm dark:shadow-none">
        <div className="relative h-56 sm:h-72 rounded-2xl overflow-hidden border border-zinc-200 dark:border-[#262A26]">
          <img
            src={event.bannerUrl}
            alt={event.name}
            className={`w-full h-full object-cover ${!isActive ? 'grayscale opacity-60' : ''}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {event.name}
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-[#F9F4E8]/60 dark:bg-[#161816] border border-zinc-200/80 dark:border-[#262A26] rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold text-[#399E00] dark:text-[#5CE600] uppercase tracking-wider">
              ОПИСАНИЕ МЕРОПРИЯТИЯ
            </h3>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {event.description}
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-[#E5F7DC] dark:bg-[#161816] border border-[#C6EDB4] dark:border-[#262A26] rounded-2xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#5CE600] dark:bg-[#5CE600]/15 text-black dark:text-[#5CE600] flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-mono text-zinc-600 dark:text-zinc-500 uppercase">
                  ДАТА ПРОВЕДЕНИЯ
                </p>
                <p className="text-sm font-bold text-[#141514] dark:text-white">{event.date}</p>
              </div>
            </div>

            <div className="bg-[#E5F7DC] dark:bg-[#161816] border border-[#C6EDB4] dark:border-[#262A26] rounded-2xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#5CE600] dark:bg-[#5CE600]/15 text-black dark:text-[#5CE600] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-mono text-zinc-600 dark:text-zinc-500 uppercase">
                  АДРЕС
                </p>
                <p className="text-sm font-bold text-[#141514] dark:text-white">{event.location}</p>
              </div>
            </div>
          </div>
        </div>

        {isActive ? (
          <button
            onClick={handleAction}
            disabled={isJoining}
            className="w-full py-4 rounded-2xl bg-[#5CE600] hover:bg-[#6EFF0A] disabled:opacity-70 text-black font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-sm cursor-pointer"
          >
            {isJoining ? (
              <>
                ВХОД НА МЕРОПРИЯТИЕ...
                <Loader2 className="w-5 h-5 animate-spin" />
              </>
            ) : (
              <>
                {isAlreadyJoined || profile ? 'ПЕРЕЙТИ К СТЕНДАМ' : 'УЧАСТВОВАТЬ И ОЦЕНИТЬ СТЕНДЫ'}
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        ) : (
          <div className="bg-zinc-100 dark:bg-[#161816] rounded-2xl p-4 text-center text-xs text-zinc-600 dark:text-zinc-400 flex items-center justify-center gap-2">
            <Lock className="w-4 h-4 text-zinc-500 dark:text-[#5CE600]" />
            Оценка стендов и интерактивная карта доступны только в день проведения активного мероприятия.
          </div>
        )}
      </div>
    </div>
  );
};
