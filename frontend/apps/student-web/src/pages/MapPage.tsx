import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Search, Flame, MapPinOff, ArrowRight } from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { StandItem } from '../types/domain';
import { HexMap } from '../components/HexMap';
import { RatingModal } from '../components/RatingModal';
import { useStudentStore } from '../store/useStudentStore';

export const MapPage: React.FC = () => {
  const { eventId } = useParams<{ eventId?: string }>();
  const { eventRegistrations, ratings, submitRating, syncRatingsFromBackend } = useStudentStore();

  const [stands, setStands] = useState<StandItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedStand, setSelectedStand] = useState<StandItem | null>(null);

  const eventStudentId = eventId ? eventRegistrations[eventId] : undefined;
  const isRegistered = Boolean(eventId && eventStudentId);

  useEffect(() => {
    if (!eventId || !eventStudentId) return;
    studentApi
      .getStandsByEventId(eventId, eventStudentId)
      .then(({ stands: loadedStands, myRatings }) => {
        setStands(loadedStands);
        syncRatingsFromBackend(eventId, myRatings);
      });
  }, [eventId, eventStudentId, syncRatingsFromBackend]);

  if (!eventId || !isRegistered) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-2">
        <div className="w-full max-w-md bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-8 text-center space-y-5 shadow-md dark:shadow-2xl text-[#141514] dark:text-white">
          <div className="w-16 h-16 rounded-2xl bg-[#F9F4E8] dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] text-[#399E00] dark:text-[#5CE600] flex items-center justify-center mx-auto">
            <MapPinOff className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-[#399E00] dark:text-[#5CE600] uppercase tracking-widest">
              ДОСТУП К КАРТЕ ОГРАНИЧЕН
            </span>
            <h1 className="text-2xl font-black uppercase">
              Карта форума недоступна
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Для начала выберите текущее мероприятие и присоединитесь к нему, чтобы открыть интерактивную карту зала.
            </p>
          </div>

          <Link
            to="/?tab=ACTIVE"
            className="w-full py-4 px-6 rounded-2xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-xs"
          >
            Выбрать текущее мероприятие
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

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

  const popularStands = [...stands]
    .filter((s) => s.avgRating !== null)
    .sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 md:hidden dark:md:flex">
          <h1 className="text-2xl sm:text-3xl font-black uppercase text-[#141514] dark:text-white">
            КАРТА ЗАЛА
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E5F7DC] dark:bg-[#5CE600]/20 text-[#287A00] dark:text-[#5CE600] text-[10px] font-mono font-bold">
            LIVE
          </span>
        </div>

        <div className="relative w-full sm:w-72 ml-auto">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Найти стенд или сектор..."
            className="w-full bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] focus:border-[#5CE600] rounded-xl py-2.5 pl-10 pr-4 text-xs text-[#141514] dark:text-white placeholder:text-zinc-400 outline-none shadow-2xs"
          />
        </div>
      </div>

      {/* Легенда карты */}
      <div className="flex flex-wrap items-center gap-5 text-[11px] font-mono font-semibold text-zinc-600 dark:text-zinc-400">
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#5CE600]" />
          ВЫСОКИЙ ВАЙБ (4.5+)
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8CEB52] dark:bg-[#358500]" />
          СРЕДНИЙ ВАЙБ
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-white dark:bg-[#2B332B] border border-zinc-300 dark:border-transparent" />
          НЕТ ОЦЕНОК
        </span>
      </div>

      {/* Гексагональная сетка */}
      <div className="bg-white/60 dark:bg-[#121412] border border-zinc-200 dark:border-[#242824] rounded-3xl p-4 sm:p-8 min-h-[380px] flex items-center justify-center">
        <HexMap
          stands={stands}
          searchQuery={search}
          onSelectStand={(stand) => setSelectedStand(stand)}
        />
      </div>

      {/* Популярные локации */}
      <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 sm:p-6 text-[#141514] dark:text-white shadow-xs dark:shadow-none">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#399E00] dark:text-[#5CE600]" />
            ПОПУЛЯРНЫЕ ЛОКАЦИИ
          </h3>
          <span className="text-[11px] font-mono text-[#399E00] dark:text-[#5CE600]">
            Обновлено только что
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {popularStands.map((st) => (
            <div
              key={st.id}
              onClick={() => setSelectedStand(st)}
              className="bg-[#F9F4E8] dark:bg-[#1E211E] hover:border-[#5CE600] border border-zinc-200 dark:border-[#2A2E2A] rounded-2xl p-4 flex items-center justify-between cursor-pointer transition"
            >
              <div>
                <p className="text-sm font-bold">{st.name}</p>
                <p className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {st.position.sector}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-[#399E00] dark:text-[#5CE600] block">
                  {st.avgRating?.toFixed(1)} ★
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedStand && (
        <RatingModal
          stand={selectedStand}
          initialRating={
            ratings.find((r) => r.eventId === eventId && r.standId === selectedStand.id)?.rating
          }
          onClose={() => setSelectedStand(null)}
          onSave={handleSaveRating}
        />
      )}
    </div>
  );
};
