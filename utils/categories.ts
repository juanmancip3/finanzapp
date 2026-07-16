import { CategoryInfo } from '../store/types';
import { Colors } from '../constants/theme';

export const CATEGORIES: CategoryInfo[] = [
  { id: 'food', name: 'Comida', icon: 'restaurant', color: Colors.categories.food },
  { id: 'transport', name: 'Transporte', icon: 'car', color: Colors.categories.transport },
  { id: 'home', name: 'Hogar', icon: 'home', color: Colors.categories.home },
  { id: 'entertainment', name: 'Entretenimiento', icon: 'game-controller', color: Colors.categories.entertainment },
  { id: 'health', name: 'Salud', icon: 'fitness', color: Colors.categories.health },
  { id: 'education', name: 'Educación', icon: 'school', color: Colors.categories.education },
  { id: 'shopping', name: 'Compras', icon: 'cart', color: Colors.categories.shopping },
  { id: 'services', name: 'Servicios', icon: 'construct', color: Colors.categories.services },
  { id: 'savings', name: 'Ahorro', icon: 'wallet', color: Colors.categories.savings },
  { id: 'other', name: 'Otro', icon: 'ellipsis-horizontal', color: Colors.categories.other },
];

export const INCOME_CATEGORIES: CategoryInfo[] = [
  { id: 'salary', name: 'Salario', icon: 'briefcase', color: Colors.success },
  { id: 'freelance', name: 'Freelance', icon: 'laptop', color: Colors.secondary },
  { id: 'investment', name: 'Inversión', icon: 'trending-up', color: Colors.primaryLight },
  { id: 'gift', name: 'Regalo', icon: 'gift', color: Colors.warning },
  { id: 'other_income', name: 'Otro', icon: 'ellipsis-horizontal', color: Colors.textSecondary },
];

export function getCategoryById(id: string): CategoryInfo {
  const all = [...CATEGORIES, ...INCOME_CATEGORIES];
  return all.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function getCategoryColor(id: string): string {
  return getCategoryById(id).color;
}
