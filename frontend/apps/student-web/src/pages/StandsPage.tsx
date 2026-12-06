import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Zap, Star, MapPin } from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { EventItem, StandItem } from '../types/domain';
import { useStudentStore } from '../store/useStudentStore';
import { RatingModal } from '../components/RatingModal';

export const StandsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { eventRegistrations, ratings, submitRating, syncRatingsFromBackend } = useStudentStore();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [stands, setStands] = useState<StandItem[]>([]);
  const [selectedStand, setSelectedStand] = useState<StandItem | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const eventStudentId = eventId ? eventRegistrations[eventId] : undefined;

  useEffect(() => {
    if (!eventId) return;
    if (!eventStudentId) {
      navigate(`/event/${eventId}/register`);
      return;
    }

    studentApi.getEventById(eventId).then((e) => setEvent(e ?? null));
    studentApi
      .getStandsByEventId(eventId, eventStudentId)
      .then(({ stands: loadedStands, myRatings }) => {
        setStands(loadedStands);
        syncRatingsFromBackend(eventId, myRatings);
      })
      .catch((err) => setErrorMsg(err.message));
  }, [eventId, eventStudentId, navigate, syncRatingsFromBackend]);

  const eventRatings = ratings.filter((r) => r.eventId === eventId);
  const ratedCount = eventRatings.length;
  const totalCount = stands.length;
  const progressPercent = totalCount > 0 ? Math.round((ratedCount / totalCount) * 100) : 0;

  const getUserRatingForStand = (standId: string) =>
    eventRatings.find((r) => r.standId === standId)?.rating;

  const handleSaveRating = async (ratingValue: number) => {
    if (!eventId || !selectedStand || !eventStudentId) return;

    try {
      await studentApi.rateStand(selectedStand.id, eventStudentId, ratingValue);
      submitRating(eventId, selectedStand.id, ratingValue);

      const { stands: updatedStands } = await studentApi.getStandsByEventId(eventId, eventStudentId);
      setStands(updatedStands);
      setSelectedStand(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка при сохранении оценки');
    }
  };

  if (errorMsg) {
    return <div className="text-red-500 py-10 text-center font-semibold">{errorMsg}</div>;
  }

  if (!event) return <div className="text-zinc-500 py-10 text-center">Загрузка каталога...</div>;

  return (
    <div className="space-y-6">
      {/* Шапка мероприятия + Белый прогресс-бар */}
      <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xs dark:shadow-none">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#141514] dark:text-white">
            {event.name}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#399E00] dark:text-[#5CE600]" />
            {event.timeRange} • {event.location}
          </p>
        </div>

        <div className="w-full md:w-72 bg-[#F9F4E8] dark:bg-[#1E211E] p-4 rounded-2xl border border-zinc-200 dark:border-[#2A2E2A]">
          <div className="flex justify-between items-center text-xs font-mono mb-2">
            <span className="text-zinc-500 dark:text-zinc-400 uppercase">ТВОЙ ПРОГРЕСС</span>
            <span className="text-[#399E00] dark:text-[#5CE600] font-bold">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-200 dark:bg-[#121412] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#5CE600] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2">
            Оценено стендов:{' '}
            <span className="text-[#399E00] dark:text-[#5CE600] font-bold">
              {ratedCount} из {totalCount}
            </span>
          </p>
        </div>
      </div>

      {stands.length === 0 ? (
        <div className="text-center py-12 text-sm text-zinc-500">
          В этом мероприятии пока нет добавленных стендов.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {stands.map((stand) => {
            const userRating = getUserRatingForStand(stand.id);
            return (
              <div
                key={stand.id}
                className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 flex flex-col justify-between text-[#141514] dark:text-white shadow-xs dark:shadow-none"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-xl font-black text-[#141514] dark:text-white">
                        {stand.name}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">{stand.tagline}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-[#222522] text-zinc-600 dark:text-zinc-400 text-[10px] font-mono">
                      {stand.position.code}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                    {stand.description}
                  </p>
                </div>

                {userRating ? (
                  <div className="bg-[#F9F4E8] dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2D332D] rounded-2xl p-3 flex items-center justify-between">
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">Ваша оценка:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-[#399E00] dark:text-[#5CE600]">
                        {userRating.toFixed(1)}
                      </span>
                      <div className="flex">
                        {Array.from({ length: 5 }, (_, i) => i + 1).map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= userRating
                                ? 'text-[#5CE600] fill-[#5CE600]'
                                : 'text-zinc-300 dark:text-zinc-500'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedStand(stand)}
                    className="w-full py-3.5 rounded-2xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    ОЦЕНИТЬ
                    <Zap className="w-4 h-4 fill-black" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedStand && (
        <RatingModal
          stand={selectedStand}
          initialRating={getUserRatingForStand(selectedStand.id)}
          onClose={() => setSelectedStand(null)}
          onSave={handleSaveRating}
        />
      )}
    </div>
  );
};
