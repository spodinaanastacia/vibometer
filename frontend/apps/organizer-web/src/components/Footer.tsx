import React, { useState } from 'react';
import { X } from 'lucide-react';

type DocType = 'privacy' | 'consent' | 'support' | null;

export const Footer: React.FC = () => {
  const [activeDoc, setActiveDoc] = useState<DocType>(null);

  const docContent: Record<Exclude<DocType, null>, { title: string; text: string }> = {
    privacy: {
      title: 'Политика конфиденциальности',
      text: 'Платформа «Вайбометр» обрабатывает адрес электронной почты и ФИО участников исключительно для идентификации на мероприятиях и формирования обезличенной аналитики качества работы стендов. Данные защищены и не передаются третьим лицам.',
    },
    consent: {
      title: 'Согласие на обработку персональных данных',
      text: 'Регистрируясь в системе «Вайбометр», пользователь даёт согласие на хранение и обработку предоставленных персональных данных (email, фамилия, имя, отчество) в соответствии с Федеральным законом № 152-ФЗ «О персональных данных».',
    },
    support: {
      title: 'Служба поддержки «Вайбометр»',
      text: 'По техническим вопросам, восстановлению доступа или корректировке данных на мероприятии обращайтесь к дежурному администратору на стойке регистрации или на почту: support@vibometer.ru',
    },
  };

  return (
    <>
      <footer className="mt-12 border-t border-zinc-200 dark:border-[#242824] pt-6 pb-8 px-4 sm:px-6 lg:px-8 text-xs text-zinc-500 dark:text-zinc-400">
        {/* Мобильная версия (Footer Mobile) */}
        <div className="md:hidden space-y-3">
          <div>
            <p className="font-black text-sm tracking-tight text-[#141514] dark:text-white uppercase">
              ВАЙБОМЕТР
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Платформа оценки мероприятий
            </p>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => setActiveDoc('privacy')}
              className="hover:text-[#399E00] dark:hover:text-[#5CE600] transition cursor-pointer"
            >
              Политика конфиденциальности
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('support')}
              className="hover:text-[#399E00] dark:hover:text-[#5CE600] transition cursor-pointer"
            >
              Поддержка
            </button>
          </div>

          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 pt-1">
            © 2026 Вайбометр
          </p>
        </div>

        {/* Десктопная версия (Footer Desktop Full) */}
        <div className="hidden md:flex max-w-7xl mx-auto items-center justify-between gap-4">
          <div>
            <p className="font-black text-xs tracking-tight text-[#141514] dark:text-white uppercase">
              ВАЙБОМЕТР
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Платформа оценки мероприятий
            </p>
          </div>

          <div className="flex items-center gap-6 text-[11px]">
            <button
              type="button"
              onClick={() => setActiveDoc('privacy')}
              className="hover:text-[#399E00] dark:hover:text-[#5CE600] transition cursor-pointer"
            >
              Политика конфиденциальности
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('consent')}
              className="hover:text-[#399E00] dark:hover:text-[#5CE600] transition cursor-pointer"
            >
              Согласие на обработку ПДн
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('support')}
              className="hover:text-[#399E00] dark:hover:text-[#5CE600] transition cursor-pointer"
            >
              Поддержка
            </button>
          </div>

          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            © 2026 Вайбометр
          </div>
        </div>
      </footer>

      {/* Модальное окно при клике на любую ссылку в подвале */}
      {activeDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#161816] border border-zinc-200 dark:border-[#2A2E2A] rounded-3xl p-6 space-y-4 shadow-2xl text-[#141514] dark:text-white">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase">{docContent[activeDoc].title}</h3>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {docContent[activeDoc].text}
            </p>
            <button
              type="button"
              onClick={() => setActiveDoc(null)}
              className="w-full py-2.5 rounded-xl bg-[#5CE600] text-black font-black text-xs uppercase cursor-pointer"
            >
              ПОНЯТНО
            </button>
          </div>
        </div>
      )}
    </>
  );
};
