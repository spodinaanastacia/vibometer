import React from 'react';
import { HashRouter as BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ShowcasePage } from './pages/ShowcasePage';
import { EventInfoPage } from './pages/EventInfoPage';
import { RegisterPage } from './pages/RegisterPage';
import { StandsPage } from './pages/StandsPage';
import { MapPage } from './pages/MapPage';
import { ProfilePage } from './pages/ProfilePage';
import { YandexCallbackPage } from './pages/YandexCallbackPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Экран 1: Витрина мероприятий */}
          <Route path="/" element={<ShowcasePage />} />

          {/* Экран 2: Детальная информация о мероприятии */}
          <Route path="/event/:eventId" element={<EventInfoPage />} />

          {/* Экран 3: Регистрация студента на мероприятие */}
          <Route path="/event/:eventId/register" element={<RegisterPage />} />

          {/* Экран 4: Каталог стендов и прогресс голосования */}
          <Route path="/event/:eventId/stands" element={<StandsPage />} />

          {/* Экран 6: Интерактивная карта площадки (с выбранным событием и заглушкой без него) */}
          <Route path="/map" element={<MapPage />} />
          <Route path="/event/:eventId/map" element={<MapPage />} />

          {/* Экран 7: Личный профиль участника */}
          <Route path="/profile" element={<ProfilePage />} />

          {/* Обработка возврата из Яндекс ID */}
          <Route path="/auth/yandex/callback" element={<YandexCallbackPage />} />

          {/* Резервный редирект (строго в самом конце) */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
