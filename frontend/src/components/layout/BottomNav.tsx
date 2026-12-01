import { NavLink } from 'react-router-dom';
import { HomeIcon, ClockIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import { HomeIcon as HomeSolid, ClockIcon as ClockSolid, Cog6ToothIcon as CogSolid } from '@heroicons/react/24/solid';

const navItems = [
  { path: '/', label: 'Главная', icon: HomeIcon, activeIcon: HomeSolid },
  { path: '/history', label: 'История', icon: ClockIcon, activeIcon: ClockSolid },
  { path: '/settings', label: 'Параметры', icon: Cog6ToothIcon, activeIcon: CogSolid },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
      <div className="flex justify-around">
        {navItems.map(({ path, label, icon: Icon, activeIcon: ActiveIcon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => 
              `flex flex-col items-center py-2 px-6 transition-colors ${
                isActive ? 'text-blue-500 bg-gray-50' : 'text-gray-500 hover:text-gray-700'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive ? <ActiveIcon className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                <span className="text-xs mt-1">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}