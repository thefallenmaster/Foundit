import React, { useState } from 'react';
import {
  BookOpen,
  CreditCard,
  Glasses,
  KeyRound,
  Package,
  Smartphone,
  ShoppingBag,
} from 'lucide-react';
import type { ItemCategory } from '../types';

export function CategoryIcon({
  category,
  className = 'w-5 h-5',
}: {
  category: ItemCategory;
  className?: string;
}) {
  switch (category) {
    case 'Electronics':
      return <Smartphone className={className} strokeWidth={1.6} />;
    case 'ID & Cards':
      return <CreditCard className={className} strokeWidth={1.6} />;
    case 'Keys':
      return <KeyRound className={className} strokeWidth={1.6} />;
    case 'Bottles & Bags':
      return <ShoppingBag className={className} strokeWidth={1.6} />;
    case 'Books':
      return <BookOpen className={className} strokeWidth={1.6} />;
    case 'Accessories':
      return <Glasses className={className} strokeWidth={1.6} />;
    default:
      return <Package className={className} strokeWidth={1.6} />;
  }
}

interface ItemMediaProps {
  src?: string;
  alt: string;
  category: ItemCategory;
  isReturned?: boolean;
  aspectClassName?: string;
  roundedClassName?: string;
}

export const ItemMedia: React.FC<ItemMediaProps> = ({
  src,
  alt,
  category,
  isReturned = false,
  aspectClassName = 'aspect-[4/3]',
  roundedClassName = 'rounded-lg',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative w-full ${aspectClassName} ${roundedClassName} bg-neutral-100 dark:bg-zinc-900 border border-neutral-200/70 dark:border-neutral-800/80 flex flex-col items-center justify-center gap-2 text-neutral-400 dark:text-neutral-500 select-none ${
          isReturned ? 'opacity-65' : ''
        }`}
      >
        <CategoryIcon category={category} className="w-8 h-8" />
        <span className="text-[11px] tracking-wide text-neutral-400 dark:text-neutral-500">
          {category}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspectClassName} ${roundedClassName} overflow-hidden bg-neutral-100 dark:bg-zinc-900 border border-neutral-200/70 dark:border-neutral-800/80`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] ${
          isReturned ? 'grayscale-[45%] opacity-75' : ''
        }`}
      />
    </div>
  );
};
