import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Edit3, X, RefreshCw } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { AuditLogRecord, SearchResultData } from '../types/admin';
import { useAdminStore } from '../store/useAdminStore';

interface EditTarget {
  table: 'student' | 'event' | 'stand';
  id: string;
  label: string;
  oldPreview: string;
  fields: string[];
}

export const AuditLogPage: React.FC = () => {
  const { adminLogin } = useAdminStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [activeTab, setActiveTab] = useState<'ALL' | 'student' | 'event' | 'stand'>('ALL');
  const [results, setResults] = useState<SearchResultData | null>(null);
  const [logs, setLogs] = useState(new Array<AuditLogRecord>());
  const [loading, setLoading] = useState(false);

  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [selectedField, setSelectedField] = useState('');
  const [newValue, setNewValue] = useState('');
  const [notice, setNotice] = useState('');

  const loadLogs = () => {
    adminApi.getAuditLogs(20).then(setLogs).catch(console.error);
  };

  const runSearch = async (qStr: string) => {
    if (qStr.trim().length < 2) return;
    setLoading(true);
    try {
      const data = await adminApi.globalSearch(qStr.trim());
      setResults(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!adminLogin) {
      navigate('/login');
      return;
    }
    loadLogs();
    const qFromUrl = searchParams.get('q');
    if (qFromUrl && qFromUrl.length >= 2) {
      setQuery(qFromUrl);
      runSearch(qFromUrl);
    }
  }, [adminLogin, navigate, searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setSearchParams({ q: query.trim() });
    runSearch(query.trim());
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
      setNotice('Изменение применено и залогировано в журнале аудита');
      setEditTarget(null);
      loadLogs();
      if (query.trim().length >= 2) runSearch(query.trim());
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка редактирования');
    }
  };

  const tabs: { key: 'ALL' | 'student' | 'event' | 'stand'; label: string }[] = [
    { key: 'ALL', label: 'Все объекты' },
    { key: 'student', label: 'Студенты' },
    { key: 'event', label: 'Мероприятия' },
    { key: 'stand', label: 'Стенды' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black uppercase">ГЛОБАЛЬНЫЙ АУДИТ ОБЪЕКТОВ</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Сквозной поиск по БД, точечная корректировка записей и история изменений
        </p>
      </div>

      {/* Строка поиска */}
      <form onSubmit={handleSearchSubmit} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            minLength={2}
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Введите email, название компании, мероприятия или UUID..."
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-lime-400 rounded-2xl py-3.5 pl-11 pr-4 text-xs outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3.5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-black font-black text-xs uppercase cursor-pointer"
        >
          {loading ? 'ПОИСК...' : 'НАЙТИ'}
        </button>
      </form>

      {/* Переключатель вкладок фильтрации */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition cursor-pointer ${
              activeTab === t.key
                ? 'bg-lime-400 text-black'
                : 'bg-white dark:bg-zinc-900 text-zinc-500 border border-zinc-200 dark:border-zinc-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="bg-lime-400/15 border border-lime-400/40 text-lime-700 dark:text-lime-400 px-4 py-3 rounded-2xl text-xs font-bold">
          ✓ {notice}
        </div>
      )}

      {/* Результаты поиска */}
      {results && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 text-xs font-mono font-bold uppercase text-zinc-400">
            РЕЗУЛЬТАТЫ ПОИСКА
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
            {(activeTab === 'ALL' || activeTab === 'student') &&
              results.students.map((st) => (
                <div key={st.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="space-y-0.5 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-lime-400/15 text-lime-700 dark:text-lime-400 font-mono text-xs font-bold">
                      Таблица: student
                    </span>
                    <p className="font-bold truncate mt-1">{st.email}</p>
                    <p className="font-mono text-zinc-400 text-xs">
                      UUID: {st.id.slice(0, 8)}... • Статус: {st.status}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      openEditModal({
                        table: 'student',
                        id: st.id,
                        label: 'student -> email / ФИО / status',
                        oldPreview: st.email,
                        fields: ['email', 'first_name', 'last_name', 'status'],
                      })
                    }
                    className="px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-black text-xs uppercase flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    РЕДАКТИРОВАТЬ
                  </button>
                </div>
              ))}

            {(activeTab === 'ALL' || activeTab === 'event') &&
              results.events.map((ev) => (
                <div key={ev.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="space-y-0.5 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-amber-400/15 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold">
                      Таблица: event
                    </span>
                    <p className="font-bold truncate mt-1">{ev.name}</p>
                    <p className="font-mono text-zinc-400 text-xs">
                      UUID: {ev.id.slice(0, 8)}... • {ev.date} • {ev.status}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      openEditModal({
                        table: 'event',
                        id: ev.id,
                        label: 'event -> name / location / status',
                        oldPreview: ev.name,
                        fields: ['name', 'location', 'status'],
                      })
                    }
                    className="px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-black text-xs uppercase flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    РЕДАКТИРОВАТЬ
                  </button>
                </div>
              ))}

            {(activeTab === 'ALL' || activeTab === 'stand') &&
              results.stands.map((st) => (
                <div key={st.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="space-y-0.5 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-sky-400/15 text-sky-600 dark:text-sky-400 font-mono text-xs font-bold">
                      Таблица: stand
                    </span>
                    <p className="font-bold truncate mt-1">{st.name}</p>
                    <p className="font-mono text-zinc-400 text-xs">UUID: {st.id.slice(0, 8)}...</p>
                  </div>
                  <button
                    onClick={() =>
                      openEditModal({
                        table: 'stand',
                        id: st.id,
                        label: 'stand -> name / description / map_position',
                        oldPreview: st.name,
                        fields: ['name', 'description', 'map_position'],
                      })
                    }
                    className="px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-black text-xs uppercase flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                    <Edit3 className="w-3.5 h-3.5" />
                    РЕДАКТИРОВАТЬ
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Нижняя таблица: Последние записи в логе аудита */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase text-zinc-400">
            ПОСЛЕДНИЕ ЗАПИСИ В ЛОГЕ АУДИТА
          </span>
          <button
            type="button"
            onClick={loadLogs}
            className="text-xs font-mono font-bold text-lime-600 dark:text-lime-400 flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Обновить
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs font-mono uppercase text-zinc-400">
                <th className="py-3 px-5">ВРЕМЯ</th>
                <th className="py-3 px-5">АДМИН</th>
                <th className="py-3 px-5">ТАБЛИЦА / ДЕЙСТВИЕ</th>
                <th className="py-3 px-5">БЫЛО -&gt; СТАЛО</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-black/5 dark:hover:bg-white/5">
                  <td className="py-3 px-5 font-mono text-zinc-500 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString('ru-RU')}
                  </td>
                  <td className="py-3 px-5 font-mono font-bold text-lime-600 dark:text-lime-400">
                    {log.admin_id}
                  </td>
                  <td className="py-3 px-5 font-mono text-zinc-500">
                    {log.target_table} ({log.action_type})
                  </td>
                  <td className="py-3 px-5 font-mono">
                    {log.old_value && log.old_value !== 'None' && (
                      <span className="line-through text-red-400 mr-2">{log.old_value}</span>
                    )}
                    <span className="font-semibold">{log.new_value}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Модальное окно корректировки записи */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase">КОРРЕКТИРОВКА ЗАПИСИ</h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs font-mono text-zinc-400">Таблица: {editTarget.label}</p>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">
                ПОЛЕ ДЛЯ ИЗМЕНЕНИЯ
              </label>
              <select
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs outline-none"
              >
                {editTarget.fields.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">
                БЫЛО (ТЕКУЩЕЕ ЗНАЧЕНИЕ)
              </label>
              <input
                type="text"
                disabled
                value={editTarget.oldPreview}
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">
                СТАЛО (НОВОЕ ЗНАЧЕНИЕ)
              </label>
              <input
                type="text"
                required
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="Введите новое значение..."
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-lime-400 rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-black text-xs uppercase cursor-pointer"
            >
              СОХРАНИТЬ И ЗАЛОГИРОВАТЬ
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
