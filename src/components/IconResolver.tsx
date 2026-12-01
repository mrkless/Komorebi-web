import React from 'react';
import {
  Bus,
  Coffee,
  Utensils,
  ShoppingCart,
  Home,
  Zap,
  Smartphone,
  Briefcase,
  Laptop,
  Cross,
  ShoppingBag,
  Heart,
  Film,
  Plane,
  GraduationCap,
  PawPrint,
  Flower2,
  Banknote,
  Gift,
  Coins,
  PiggyBank,
  Landmark,
  CreditCard,
  Wallet,
  Sparkles,
} from 'lucide-react';
import { IconKey } from '../types/models';

export const IconBadgeGlyph: React.FC<{
  iconKey?: string | null;
  className?: string;
  size?: number;
}> = ({ iconKey, className = '', size = 18 }) => {
  const key = (iconKey ?? 'SPARKLE') as IconKey;
  switch (key) {
    case 'COMMUTE':
      return <Bus size={size} className={className} />;
    case 'COFFEE':
      return <Coffee size={size} className={className} />;
    case 'DINING':
      return <Utensils size={size} className={className} />;
    case 'GROCERIES':
      return <ShoppingCart size={size} className={className} />;
    case 'HOME':
      return <Home size={size} className={className} />;
    case 'UTILITIES':
      return <Zap size={size} className={className} />;
    case 'MOBILE':
    case 'EWALLET':
      return <Smartphone size={size} className={className} />;
    case 'WORK':
      return <Briefcase size={size} className={className} />;
    case 'LAPTOP':
      return <Laptop size={size} className={className} />;
    case 'HEALTH':
      return <Cross size={size} className={className} />;
    case 'SHOPPING':
      return <ShoppingBag size={size} className={className} />;
    case 'FAMILY':
      return <Heart size={size} className={className} />;
    case 'LEISURE':
      return <Film size={size} className={className} />;
    case 'TRAVEL':
      return <Plane size={size} className={className} />;
    case 'EDUCATION':
      return <GraduationCap size={size} className={className} />;
    case 'PETS':
      return <PawPrint size={size} className={className} />;
    case 'SELF_CARE':
      return <Flower2 size={size} className={className} />;
    case 'SALARY':
      return <Banknote size={size} className={className} />;
    case 'BONUS':
      return <Gift size={size} className={className} />;
    case 'FREELANCE':
      return <Coins size={size} className={className} />;
    case 'SAVINGS':
      return <PiggyBank size={size} className={className} />;
    case 'BANK':
      return <Landmark size={size} className={className} />;
    case 'CARD':
      return <CreditCard size={size} className={className} />;
    case 'WALLET':
      return <Wallet size={size} className={className} />;
    case 'SPARKLE':
    default:
      return <Sparkles size={size} className={className} />;
  }
};
