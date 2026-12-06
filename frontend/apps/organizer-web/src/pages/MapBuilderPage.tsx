import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Save, Check, Search } from 'lucide-react';
import { organizerApi } from '../api/organizerApi';
import { OrganizerStand } from '../types/organizer';

export const MapBuilderPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();

  const [stands, setStands] = useState<OrganizerStand[]>([]);
  const [selectedHex, setSelectedHex] = useState<string>('1-1');
  const [standSearch, setStandSearch] = useState('');
  const [newStandName, setNewStandName] = useState('');
  const [newStandDesc, setNewStandDesc] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    organizerApi.getEventDetails(eventId).then((res) => setStands(res.stands));
  }, [eventId]);

  const rows = Array.from({ length: 4 }, (_, i) => i + 1);
  const cols = Array.from({ length: 4 }, (_, i) => i + 1);

  const getStandAtHex = (pos: string) =>
    stands.find((s) => s.map_position.trim() === pos);

  const handleAssignStandToHex = (standId: string) => {
    setStands((prev) =>
      prev.map((s) => (s.id === standId ? { ...s, map_position: selectedHex } : s))
    );
  };

  const handleCreateStand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !newStandName.trim()) return;

    const created = await organizerApi.addStand(eventId, {
      name: newStandName.trim(),
      description: newStandDesc.trim(),
      map_position: selectedHex,
    });

    setStands((prev) => [
      ...prev,
      {
        id: created.stand_id,
        name: created.name,
        description: newStandDesc.trim(),
        map_position: created.map_position,
        average_rating: null,
        votes_count: 0,
      },
    ]);
    setNewStandName('');
    setNewStandDesc('');
    setShowAddForm(false);
  };

  const handleSaveMap = async () => {
    if (!eventId) return;
    const grid = stands.map((s) => ({
      stand_id: s.id,
      map_position: s.map_position,
    }));
    await organizerApi.saveMap(eventId, grid);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const filteredStands = stands.filter((s) =>
    s.name.toLowerCase().includes(standSearch.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Левая колонка (2/3): сетка гексагонов */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-black uppercase">РЕДАКТИРОВАНИЕ КАРТЫ</h1>
            <span className="text-[10px] font-mono text-[#399E00] dark:text-[#5CE600] uppercase">
              ВЫБРАНА ЯЧЕЙКА: [{selectedHex}]
            </span>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3.5 py-2 rounded-xl bg-[#5CE600] text-black font-black text-xs uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            ДОБАВИТЬ СТЕНД
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleCreateStand}
            className="bg-white dark:bg-[#161816] border border-[#5CE600] rounded-2xl p-4 space-y-3"
          >
            <p className="text-xs font-mono uppercase text-[#399E00] dark:text-[#5CE600]">
              НОВЫЙ СТЕНД В СОТУ {selectedHex}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newStandName}
                onChange={(e) => setNewStandName(e.target.value)}
                placeholder="Название компании (например: СБЕР)"
                className="bg-[#F9F4E8] dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
              <input
                type="text"
                value={newStandDesc}
                onChange={(e) => setNewStandDesc(e.target.value)}
                placeholder="Краткое описание стенда"
                className="bg-[#F9F4E8] dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#5CE600] text-black text-xs font-black uppercase cursor-pointer"
            >
              СОЗДАТЬ И РАЗМЕСТИТЬ
            </button>
          </form>
        )}

        {/* Сетка гексов */}
        <div className="bg-white/70 dark:bg-[#121412] border border-zinc-200 dark:border-[#242824] rounded-3xl p-6 sm:p-10 min-h-[420px] flex flex-col items-center justify-center overflow-x-auto">
          <div className="space-y-[-14px]">
            {rows.map((r) => (
              <div key={r} className={`flex gap-2.5 ${r % 2 === 1 ? 'translate-x-10' : ''}`}>
                {cols.map((c) => {
                  const pos = `${r}-${c}`;
                  const stand = getStandAtHex(pos);
                  const isSelected = selectedHex === pos;

                  return (
                    <div
                      key={pos}
                      onClick={() => setSelectedHex(pos)}
                      className={`w-20 h-22 hex-clip flex flex-col items-center justify-center text-center p-1.5 cursor-pointer transition-all select-none ${
                        stand
                          ? 'bg-[#5CE600] text-black font-black shadow-[0_0_25px_rgba(92,230,0,0.45)]'
                          : isSelected
                          ? 'bg-zinc-300 dark:bg-[#354035] text-black dark:text-white'
                          : 'bg-[#DDF5D2] dark:bg-[#1B1E1B] text-zinc-500 hover:opacity-80'
                      }`}
                    >
                      <span className="text-[9px] font-mono">{pos}</span>
                      {stand && (
                        <span className="text-[10px] font-black uppercase leading-tight line-clamp-1 mt-0.5">
                          {stand.name}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Легенда снизу */}
        <div className="flex flex-wrap items-center gap-5 text-[10px] font-mono text-zinc-500 uppercase">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5CE600]" />
            АКТИВНАЯ ЯЧЕЙКА (С КОМПАНИЕЙ)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DDF5D2] dark:bg-[#1B1E1B]" />
            ПУСТАЯ ЯЧЕЙКА
          </span>
        </div>
      </div>

      {/* Правая колонка (1/3): панель СТЕНДЫ УЧАСТНИКОВ + кнопка СОХРАНИТЬ ИЗМЕНЕНИЯ КАРТЫ */}
      <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider">СТЕНДЫ УЧАСТНИКОВ</h3>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={standSearch}
            onChange={(e) => setStandSearch(e.target.value)}
            placeholder="Поиск по названию..."
            className="w-full bg-[#F9F4E8]/60 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] rounded-xl py-2 pl-9 pr-3 text-xs outline-none"
          />
        </div>

        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {filteredStands.map((st) => (
            <div
              key={st.id}
              className="bg-[#F9F4E8]/50 dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2C302C] rounded-2xl p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black uppercase">{st.name}</h4>
                <span className="px-2 py-0.5 rounded bg-[#E5F7DC] dark:bg-[#5CE600]/15 text-[#287A00] dark:text-[#5CE600] text-[9px] font-mono font-bold">
                  {st.map_position}
                </span>
              </div>
              {st.description && (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2">
                  {st.description}
                </p>
              )}
              <button
                onClick={() => handleAssignStandToHex(st.id)}
                className="w-full py-2 rounded-lg bg-white dark:bg-[#272B27] hover:bg-[#5CE600] hover:text-black border border-zinc-200 dark:border-transparent text-[10px] font-mono font-bold uppercase transition cursor-pointer"
              >
                РАЗМЕСТИТЬ В [{selectedHex}]
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={handleSaveMap}
          className="w-full py-3.5 rounded-xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {savedNotice ? (
            <>
              <Check className="w-4 h-4" /> КАРТА СОХРАНЕНА!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> СОХРАНИТЬ ИЗМЕНЕНИЯ КАРТЫ
            </>
          )}
        </button>
      </div>
    </div>
  );
};
