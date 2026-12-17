import React from 'react';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { ProgressiveImage } from '../ui/ProgressiveImage';
import { GameIcon, getShopItemIconName } from './GameAssets';

export const SheherazadePortrait: React.FC<{ className?: string }> = ({
  className = 'w-20 h-20',
}) => (
  <div
    className={`overflow-hidden rounded-full border-2 border-[#F5C542]/75 shadow-[0_0_16px_rgba(245,197,66,0.28)] bg-[#1B133B] ${className}`}
  >
    <ProgressiveImage
      src={ILLUSTRATIONS.sheherazadePortrait}
      alt="Portrait de Shéhérazade"
      priority
      className="w-full h-full"
      imgClassName="w-full h-full object-cover object-top"
    />
  </div>
);

export const ShopItemIcon: React.FC<{ itemId: string; className?: string }> = ({
  itemId,
  className = 'w-11 h-11',
}) => <GameIcon name={getShopItemIconName(itemId)} className={className} />;
