import React from 'react';
import { Moon, BookOpen, Compass, User } from 'lucide-react';

export type AppTab = 'accueil' | 'apprendre' | 'aventure' | 'heros';

interface BottomTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const TABS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'accueil', label: 'Accueil', icon: Moon },
  { id: 'apprendre', label: 'Apprendre', icon: BookOpen },
  { id: 'aventure', label: 'Aventure', icon: Compass },
  { id: 'heros', label: 'Mon héros', icon: User },
];

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-[#F5C542]/25 bg-[#070B1E]/95 backdrop-blur-md"
    >
      <div className="mx-auto grid h-full max-w-xl grid-cols-4 items-center px-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#F5C542]'
                  : 'text-[#B8B2C8] hover:text-[#F8F4E8]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
