import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, QrCode, Loader2 } from 'lucide-react';
import { organizerApi } from '../api/organizerApi';
import { useOrganizerStore } from '../store/useOrganizerStore';

export const CreateEventPage: React.FC = () => {
  const { session, setSelectedEventId } = useOrganizerStore();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [location, setLocation] = useState('');

  const [createdEvent, setCreatedEvent] = useState<{
    event_id: string;
    share_url: string;
    qr_code_svg: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !name || !date || !location) return;

    setLoading(true);
    setError('');
    try {
      const startAt = `${date}T${time}:00`;
      const endAt = `${date}T19:00:00`;

      const res = await organizerApi.createEvent(session.organizerId, {
        name,
        description,
        date,
        start_at: startAt,
        end_at: endAt,
        location,
      });

      setCreatedEvent(res);
      setSelectedEventId(res.event_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать событие');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSvg = () => {
    if (!createdEvent?.qr_code_svg) return;
    const blob = new Blob([createdEvent.qr_code_svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR_${name.replace(/\s+/g, '_')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black uppercase">СОЗДАНИЕ НОВОГО МЕРОПРИЯТИЯ</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Заполните базовую информацию о событии для генерации карточки и точки входа
        </p>
      </div>

      {/* Двухколоночная раскладка по десктопному макету */}
      <form onSubmit={handleCreate} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Левая колонка (2/3): форма параметров */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-6 space-y-4">
            <div>
              <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1.5">
                НАЗВАНИЕ *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Введите название мероприятия"
                className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1.5">
                ОПИСАНИЕ *
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Краткое описание события..."
                className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1.5">
                  ДАТА ПРОВЕДЕНИЯ *
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1.5">
                  ВРЕМЯ НАЧАЛА *
                </label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1.5">
                МЕСТО ПРОВЕДЕНИЯ *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Адрес или название локации"
                className="w-full bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] focus:border-[#5CE600] rounded-xl py-3 px-4 text-sm outline-none"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}

          {!createdEvent ? (
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3.5 rounded-xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'СОХРАНИТЬ'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-3.5 rounded-xl bg-white dark:bg-[#1E211E] border border-zinc-200 dark:border-transparent text-zinc-600 dark:text-zinc-400 font-bold text-xs uppercase cursor-pointer"
              >
                ОТМЕНА
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate(`/event/${createdEvent.event_id}/map`)}
              className="px-8 py-4 rounded-xl bg-[#5CE600] text-black font-black text-xs uppercase tracking-wider cursor-pointer"
            >
              ПЕРЕЙТИ К КОНСТРУКТОРУ КАРТЫ ЗАЛА →
            </button>
          )}
        </div>

        {/* Правая колонка (1/3): карточка ТОЧКА ВХОДА с QR-кодом */}
        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-6 flex flex-col items-center text-center space-y-4">
          <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
            ТОЧКА ВХОДА
          </span>

          {createdEvent ? (
            <div
              className="w-44 h-44 bg-white p-2.5 rounded-2xl border border-zinc-200 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              dangerouslySetInnerHTML={{ __html: createdEvent.qr_code_svg }}
            />
          ) : (
            <div className="w-40 h-40 bg-zinc-100 dark:bg-[#1E211E] rounded-2xl flex items-center justify-center text-zinc-400">
              <QrCode className="w-16 h-16" />
            </div>
          )}

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Этот QR-код будет использоваться для регистрации участников на входе
          </p>

          <button
            type="button"
            disabled={!createdEvent}
            onClick={handleDownloadSvg}
            className={`w-full py-3 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-2 transition ${
              createdEvent
                ? 'bg-[#5CE600] text-black hover:bg-[#6EFF0A] cursor-pointer'
                : 'bg-zinc-100 dark:bg-[#232623] text-zinc-400 cursor-not-allowed'
            }`}
          >
            <Download className="w-4 h-4" />
            СКАЧАТЬ QR-КОД (SVG)
          </button>
        </div>
      </form>
    </div>
  );
};

