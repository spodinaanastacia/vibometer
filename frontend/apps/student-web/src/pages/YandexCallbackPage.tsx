import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { useStudentStore } from '../store/useStudentStore';

export const YandexCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setDirectProfile, setBackendAuth } = useStudentStore();
  const [error, setError] = useState('');
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const code = searchParams.get('code');
    const rawState = searchParams.get('state');

    if (!code) {
      setError('Яндекс ID не передал код авторизации');
      return;
    }

    let eventId: string | undefined;
    let newsletterConsent = false;

    if (rawState) {
      try {
        const parsed = JSON.parse(rawState);
        eventId = parsed.eventId;
        newsletterConsent = Boolean(parsed.newsletterConsent);
      } catch {
        // Игнорируем пустой state
      }
    }

    studentApi
      .authWithYandex(code, eventId, newsletterConsent)
      .then(({ student, event_student_id }) => {
        setDirectProfile({
          id: student.id,
          email: student.email,
          emailVerified: student.email_verified,
          firstName: student.first_name ?? '',
          lastName: student.last_name ?? '',
          middleName: student.middle_name ?? '',
          newsletterConsent,
        });

        if (eventId && event_student_id) {
          setBackendAuth({
            studentId: student.id,
            eventStudentId: event_student_id,
            email: student.email,
            newsletterConsent,
            eventId,
          });
          navigate(`/event/${eventId}/stands`, { replace: true });
        } else {
          navigate('/profile', { replace: true });
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Ошибка входа через Яндекс ID');
      });
  }, [searchParams, navigate, setDirectProfile, setBackendAuth]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
      {!error ? (
        <>
          <Loader2 className="w-10 h-10 text-[#5CE600] animate-spin" />
          <h2 className="text-xl font-black uppercase">Авторизация через Яндекс ID...</h2>
          <p className="text-xs text-zinc-500">Получаем подтверждённые данные профиля</p>
        </>
      ) : (
        <div className="bg-white dark:bg-[#161816] border border-red-500/40 rounded-3xl p-6 max-w-md space-y-4">
          <p className="text-sm font-bold text-red-500">{error}</p>
          <button
            onClick={() => navigate('/profile')}
            className="px-6 py-3 rounded-xl bg-[#5CE600] text-black font-black text-xs uppercase cursor-pointer"
          >
            Вернуться назад
          </button>
        </div>
      )}
    </div>
  );
};
