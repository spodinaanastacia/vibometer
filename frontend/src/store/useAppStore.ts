import { create } from 'zustand';

// Тип для стенда Мероприятия
export interface Stand {
  id: string;
  name: string;
  position: string;
  description: string;
  logo?: string;
  averageRating?: number;
  userRating?: number; // Оценка, которую поставил именно этот студент
}

// Перечень экранов для навигации
export type Screen = 'REGISTRATION' | 'MAIN' | 'LEAVE_RATING' | 'MAP' | 'PROFILE';

interface AppState {
  currentScreen: Screen;
  email: string;
  isRegistered: boolean;
  selectedStandId: string | null; // Стенд, который мы сейчас оцениваем
  stands: Stand[];
  
  // Экшены (функции изменения состояния)
  setScreen: (screen: Screen) => void;
  registerStudent: (email: string) => void;
  selectStand: (id: string | null) => void;
  setUserRating: (standId: string, rating: number) => void;
  logout: () => void;
}

// Начальные демо-данные стендов строго по дизайну
const initialStands: Stand[] = [
  { id: '1', name: 'ЦФТ', position: 'Стенд В-07', description: 'Разрабатываем цифровые решения для бизнеса и финансов.', userRating: undefined },
  { id: '2', name: 'СБЕР', position: 'Стенд А-01', description: 'Технологии, которые помогают людям и компаниям каждый день.', userRating: 4 },
  { id: '3', name: 'Яндекс', position: 'Стенд С-03', description: 'Создаем сервисы и технологии для миллионов пользователей.', userRating: undefined },
];

export const useAppStore = create<AppState>((set) => ({
  currentScreen: 'REGISTRATION', // Стартуем с экрана регистрации
  email: '',
  isRegistered: false,
  selectedStandId: null,
  stands: initialStands,

  setScreen: (screen) => set({ currentScreen: screen }),
  
  registerStudent: (email) => set({ 
    email, 
    isRegistered: true, 
    currentScreen: 'MAIN' // После успешного ввода сразу перекидываем на Главную
  }),
  
  selectStand: (id) => set({ selectedStandId: id }),
  
  setUserRating: (standId, rating) => set((state) => ({
    stands: state.stands.map((stand) => 
      stand.id === standId ? { ...stand, userRating: rating } : stand
    )
  })),

  logout: () => set({
    currentScreen: 'REGISTRATION',
    email: '',
    isRegistered: false,
    selectedStandId: null
  })
}));
