import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Activity } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { AuditLogRecord, OrganizerRecord } from '../types/admin';
import { useAdminStore } from '../store/useAdminStore';

export const OrganizersPage: React.FC = () => {
  const { adminLogin } = useAdminStore();
  const navigate = useNavigate();

  const [organizers, setOrganizers] = useState(new Array<OrganizerRecord>());
  const [recentLogs, setRecentLogs] = useState(new Array<AuditLogRecord>());
  const [showModal, setShowModal] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [eventsLimit, setEventsLimit] = useState(5);
  const [error, setError] = useState('');

  const loadData = () => {
    adminApi.getOrganizers().then(setOrganizers).catch(console.error);
    adminApi.getAuditLogs(4).then(setRecentLogs).catch(console.error);
  };

  useEffect(() => {
    if (!adminLogin) {
      navigate('/login');
      return;
    }
    loadData();
  }, [adminLogin, navigate]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminLogin) return;
    setError('');

    try {
      await adminApi.createOrganizer(
        {
          email: email.trim(),
          password,
          company_name: companyName.trim(),
          events_limit: Number(eventsLimit),
        },
        adminLogin
      );
      setEmail('');
      setPassword('');
      setCompanyName('');
      setEventsLimit(5);
      setShowModal(false);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания');
    }
  };

  const handleToggleStatus = async (org: OrganizerRecord) => {
    if (!adminLogin) return;
    const nextStatus = org.status === 'Active' ? 'Blocked' : 'Active';
    await adminApi.updateOrganizerStatus(org.id, nextStatus, adminLogin);
    loadData();
  };

  const activeCount = organizers.filter((o) => o.status === 'Active').length;
  const blockedCount = organizers.filter((o) => o.status === 'Blocked').length;
  const totalEventsCount = organizers.reduce((acc, o) => acc + (o.events_count || 0), 0);

  return (
    <div className="space-y-6">
      {/* Шапка */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black uppercase">УЧЕТНЫЕ ЗАПИСИ ОРГАНИЗАТОРОВ</h1>

        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-3 rounded-xl bg-[#5CE600] hover:bg-[#6EFF0A] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          ЗАРЕГИСТРИРОВАТЬ ОРГАНИЗАТОРА
        </button>
      </div>

      {/* 4 KPI-карточки по макету */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-2xl p-4">
          <span className="text-[10px] font-mono text-zinc-400 uppercase block">
            ВСЕГО КОМПАНИЙ
          </span>
          <p className="text-3xl font-black mt-1.5">{organizers.length}</p>
          <div className="w-full h-1 bg-[#5CE600] rounded-full mt-3" />
        </div>

        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-2xl p-4">
          <span className="text-[10px] font-mono text-zinc-400 uppercase block">
            АКТИВНЫХ ОРГ.
          </span>
          <p className="text-3xl font-black text-[#399E00] dark:text-[#5CE600] mt-1.5">
            {activeCount}
          </p>
          <div className="w-full h-1 bg-[#5CE600] rounded-full mt-3" />
        </div>

        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-2xl p-4">
          <span className="text-[10px] font-mono text-zinc-400 uppercase block">
            ПРОВЕДЕНО МЕРОПРИЯТИЙ
          </span>
          <p className="text-3xl font-black text-amber-500 mt-1.5">{totalEventsCount}</p>
          <div className="w-full h-1 bg-amber-400 rounded-full mt-3" />
        </div>

        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-2xl p-4">
          <span className="text-[10px] font-mono text-zinc-400 uppercase block">
            ЗАБЛОКИРОВАНО
          </span>
          <p className="text-3xl font-black text-red-500 mt-1.5">{blockedCount}</p>
          <div className="w-full h-1 bg-red-500 rounded-full mt-3" />
        </div>
      </div>

      {/* Десктопная таблица организаторов */}
      <div className="hidden md:block bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl overflow-hidden shadow-xs dark:shadow-none">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-[#242824] text-[10px] font-mono uppercase text-zinc-400">
              <th className="py-4 px-5">UUID</th>
              <th className="py-4 px-5">EMAIL</th>
              <th className="py-4 px-5">КОМПАНИЯ</th>
              <th className="py-4 px-5">ЛИМИТ</th>
              <th className="py-4 px-5">СТАТУС</th>
              <th className="py-4 px-5 text-right">ДЕЙСТВИЕ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-[#242824] text-xs">
            {organizers.map((org) => {
              const isBlocked = org.status === 'Blocked';
              return (
                <tr key={org.id} className="hover:bg-black/2 dark:hover:bg-white/2">
                  <td className="py-4 px-5 font-mono text-[11px] text-zinc-400">
                    {org.id.slice(0, 8)}...
                  </td>
                  <td className="py-4 px-5 font-bold">{org.email}</td>
                  <td className="py-4 px-5">
                    <span className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-[#2E332E] text-[11px] font-bold uppercase">
                      {org.company_name}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-mono">
                    {org.events_count} / {org.events_limit}
                  </td>
                  <td className="py-4 px-5 font-mono font-bold text-[11px]">
                    {isBlocked ? (
                      <span className="text-red-500">• BLOCKED</span>
                    ) : (
                      <span className="text-[#399E00] dark:text-[#5CE600]">• ACTIVE</span>
                    )}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <button
                      onClick={() => handleToggleStatus(org)}
                      className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase border transition cursor-pointer ${
                        isBlocked
                          ? 'bg-[#5CE600] border-[#5CE600] text-black hover:bg-[#6EFF0A]'
                          : 'border-red-500/40 text-red-500 hover:bg-red-500 hover:text-white'
                      }`}
                    >
                      {isBlocked ? 'РАЗБЛОКИРОВАТЬ' : 'ЗАБЛОКИРОВАТЬ'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Мобильные карточки организаторов (как на мобильном макете 02) */}
      <div className="md:hidden space-y-3">
        {organizers.map((org) => {
          const isBlocked = org.status === 'Blocked';
          return (
            <div
              key={org.id}
              className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-2xl p-4 space-y-3"
            >
              <div>
                <h3 className="text-sm font-black uppercase">Компания: {org.company_name}</h3>
                <p className="text-[11px] font-mono text-zinc-400 mt-0.5">
                  {org.email} • Лимит мероприятий: {org.events_limit}
                </p>
                <span
                  className={`inline-block mt-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    isBlocked
                      ? 'bg-red-500/15 text-red-500'
                      : 'bg-[#E5F7DC] dark:bg-[#5CE600]/15 text-[#287A00] dark:text-[#5CE600]'
                  }`}
                >
                  {org.status}
                </span>
              </div>

              <button
                onClick={() => handleToggleStatus(org)}
                className={`w-full py-2.5 rounded-xl text-xs font-black uppercase transition cursor-pointer ${
                  isBlocked
                    ? 'bg-[#5CE600] text-black'
                    : 'bg-zinc-100 dark:bg-[#222522] text-zinc-600 dark:text-zinc-300'
                }`}
              >
                {isBlocked ? 'Разблокировать' : 'Заблокировать'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Нижние виджеты на десктопе (Лог последних действий + Нагрузка на БД) */}
      <div className="hidden lg:grid grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#262A26] rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-[#399E00] dark:text-[#5CE600] uppercase">
            <Activity className="w-3.5 h-3.5" />
            ЛОГ ПОСЛЕДНИХ ДЕЙСТВИЙ
          </div>
          <div className="space-y-2 text-[11px] font-mono">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex justify-between text-zinc-500">
                <span className="truncate pr-2">
                  <strong className="text-lime-600 dark:text-lime-400">{log.action_type}</strong>{' '}
                  {log.target_table}: {log.new_value}
                </span>
                <span className="shrink-0">
                  {new Date(log.created_at).toLocaleTimeString('ru-RU')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 flex flex-col justify-between">
          <span className="text-xs font-mono font-bold text-zinc-400 uppercase">
            НАГРУЗКА НА БАЗУ ДАННЫХ
          </span>
          <svg viewBox="0 0 280 60" className="w-full h-16 overflow-visible mt-2">
            <path
              d="M 0 45 Q 45 20, 90 35 T 180 25 T 280 15"
              fill="none"
              stroke="#5CE600"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Модальное окно "НОВЫЙ ОРГАНИЗАТОР" */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase">НОВЫЙ ОРГАНИЗАТОР</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">
                EMAIL (ЛОГИН)*
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.ru"
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-lime-400 rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">
                НАЗВАНИЕ КОМПАНИИ ИЛИ ВУЗА*
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Яндекс"
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-lime-400 rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">
                ВРЕМЕННЫЙ ПАРОЛЬ*
              </label>
              <input
                type="text"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Задайте пароль для входа"
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-lime-400 rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">
                ЛИМИТ МЕРОПРИЯТИЙ*
              </label>
              <input
                type="number"
                min={1}
                max={100}
                required
                value={eventsLimit}
                onChange={(e) => setEventsLimit(Number(e.target.value))}
                className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-lime-400 rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="submit"
                className="py-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-black text-xs uppercase cursor-pointer"
              >
                СОЗДАТЬ
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold text-xs uppercase cursor-pointer"
              >
                ОТМЕНА
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
