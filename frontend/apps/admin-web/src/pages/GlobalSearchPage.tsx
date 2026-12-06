import React, { useState } from 'react';
import { Search, Edit3, X } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { SearchResultData } from '../types/admin';
import { useAdminStore } from '../store/useAdminStore';

interface EditTarget {
  table: 'student' | 'event' | 'stand';
  id: string;
  label: string;
  fields: string[];
}

export const GlobalSearchPage: React.FC = () => {
  const { adminLogin } = useAdminStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultData | null>(null);
  const [loading, setLoading] = useState(false);

  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [selectedField, setSelectedField] = useState('');
  const [newValue, setNewValue] = useState('');
  const [notice, setNotice] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setLoading(true);
    try {
      const data = await adminApi.globalSearch(query.trim());
      setResults(data);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (target: EditTarget) => {
    setEditTarget(target);
    setSelectedField(target.fields[0]);
    setNewValue('');
    setNotice('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget || !adminLogin || !newValue.trim()) return;

    try {
      await adminApi.manualEditRecord(
        {
          table_name: editTarget.table,
          record_id: editTarget.id,
          field_name: selectedField,
          new_value: newValue.trim(),
        },
        adminLogin
      );
      setNotice('Изменение применено и записано в журнал аудита!');
      setEditTarget(null);
      const updated = await adminApi.globalSearch(query.trim());
      setResults(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка редактирования');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black uppercase">СКВОЗНОЙ ПОИСК И КОРРЕКТИРОВКА</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Поиск по email студента, названию мероприятия, стенду или UUID с фиксацией изменений в аудите
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            minLength={2}
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Введите минимум 2 символа (email, название или UUID)..."
            className="w-full bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] focus:border-[#5CE600] rounded-2xl py-3.5 pl-11 pr-4 text-sm outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3.5 rounded-2xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase cursor-pointer"
        >
          {loading ? 'ПОИСК...' : 'НАЙТИ'}
        </button>
      </form>

      {notice && (
        <div className="bg-[#E5F7DC] dark:bg-[#5CE600]/15 text-[#287A00] dark:text-[#5CE600] px-4 py-3 rounded-2xl text-xs font-bold">
          ✓ {notice}
        </div>
      )}

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Студенты */}
          <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase text-[#399E00] dark:text-[#5CE600]">
              СТУДЕНТЫ ({results.students.length})
            </h3>
            {results.students.map((st) => (
              <div
                key={st.id}
                className="bg-[#F9F4E8]/60 dark:bg-[#1E211E] rounded-2xl p-3.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{st.email}</p>
                  <span className="text-[10px] font-mono text-zinc-400">Статус: {st.status}</span>
                </div>
                <button
                  onClick={() =>
                    openEditModal({
                      table: 'student',
                      id: st.id,
                      label: st.email,
                      fields: ['email', 'first_name', 'last_name', 'status'],
                    })
                  }
                  className="p-2 rounded-lg bg-white dark:bg-[#262A26] hover:bg-[#5CE600] hover:text-black transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Мероприятия */}
          <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase text-[#399E00] dark:text-[#5CE600]">
              МЕРОПРИЯТИЯ ({results.events.length})
            </h3>
            {results.events.map((ev) => (
              <div
                key={ev.id}
                className="bg-[#F9F4E8]/60 dark:bg-[#1E211E] rounded-2xl p-3.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{ev.name}</p>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {ev.date} • {ev.status}
                  </span>
                </div>
                <button
                  onClick={() =>
                    openEditModal({
                      table: 'event',
                      id: ev.id,
                      label: ev.name,
                      fields: ['name', 'location', 'status'],
                    })
                  }
                  className="p-2 rounded-lg bg-white dark:bg-[#262A26] hover:bg-[#5CE600] hover:text-black transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Стенды */}
          <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase text-[#399E00] dark:text-[#5CE600]">
              СТЕНДЫ ({results.stands.length})
            </h3>
            {results.stands.map((st) => (
              <div
                key={st.id}
                className="bg-[#F9F4E8]/60 dark:bg-[#1E211E] rounded-2xl p-3.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{st.name}</p>
                  <span className="text-[10px] font-mono text-zinc-400 truncate block">
                    ID: {st.id.slice(0, 8)}...
                  </span>
                </div>
                <button
                  onClick={() =>
                    openEditModal({
                      table: 'stand',
                      id: st.id,
                      label: st.name,
                      fields: ['name', 'description', 'map_position'],
                    })
                  }
                  className="p-2 rounded-lg bg-white dark:bg-[#262A26] hover:bg-[#5CE600] hover:text-black transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Модальное окно ручной корректировки */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#2A2E2A] rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase">РУЧНАЯ КОРРЕКТИРОВКА</h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-500">
              Объект: <strong>{editTarget.label}</strong> ({editTarget.table})
            </p>

            <div>
              <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                ПОЛЕ ДЛЯ ИЗМЕНЕНИЯ
              </label>
              <select
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="w-full bg-[#F9F4E8] dark:bg-[#1E211E] border border-zinc-200 dark:border-[#2E332E] rounded-xl px-3.5 py-2.5 text-xs outline-none"
              >
                {editTarget.fields.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                НОВОЕ ЗНАЧЕНИЕ
              </label>
              <input
                type="text"
                required
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="Введите исправленное значение..."
                className="w-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-lime-400 rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-black text-xs uppercase cursor-pointer"
            >
              ПРИМЕНИТЬ И ЗАПИСАТЬ В АУДИТ
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
