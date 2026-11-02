import { useAppStore, type Screen } from '../store/useAppStore';

export default function NavBar() {
  const { currentScreen, setScreen } = useAppStore();

  // Явно указываем тип Screen для свойства screen каждого элемента меню
  const navItems: { screen: Screen; label: string; icon: React.ReactNode }[] = [
    {
      screen: 'MAIN',
      label: 'Главная',
      icon: (
        <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
        </svg>
      ),
    },
    {
      screen: 'MAP',
      label: 'Карта',
      icon: (
        <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.446 5.25-2.25c.43-.184.747-.573.747-1.03V3.787c0-.518-.445-.963-.961-.872l-5.617.99a2.902 2.902 0 0 1-1.004 0l-5.11-.901a2.893 2.893 0 0 0-1.004 0l-5.353.945c-.54.095-.953.563-.953 1.11v12.73c0 .522.423.963.948.885l5.356-.83a2.9 2.9 0 0 1 1.012 0l4.316.732a2.9 2.9 0 0 0 1.013 0Z" />
        </svg>
      ),
    },
    {
      screen: 'PROFILE',
      label: 'Профиль',
      icon: (
        <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#1c1c1e] border-t border-zinc-800/80 pb-4 z-50">
      <div className="max-w-md mx-auto flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = currentScreen === item.screen;
          return (
            <button
              key={item.screen}
              onClick={() => setScreen(item.screen)}
              className="flex flex-col items-center justify-center w-20 h-full transition-all space-y-1"
            >
              <div className={isActive ? 'text-[#39ff14]' : 'text-zinc-500'}>
                {item.icon}
              </div>
              <span className={`text-[10px] font-medium tracking-wide ${isActive ? 'text-[#39ff14]' : 'text-zinc-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
