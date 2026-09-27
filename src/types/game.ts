export type FlavorType = '傳統' | '水果清新' | '濃郁茶香' | '豪華秋味' | '甜蜜奶香' | '特殊創想';

export interface Ingredient {
  id: string;
  name: string;
  category: 'base' | 'filling' | 'topping';
  cost: number;
  stock: number;
  flavor: FlavorType;
  quality: number; // 1 - 5
  description: string;
  icon: string;
}

export interface Recipe {
  id: string;
  name: string;
  baseIngredient: string;
  fillingIngredient: string;
  toppingIngredient?: string;
  cost: number;
  price: number;
  flavor: FlavorType;
  appeal: number; // 1-100
  soldCount: number;
  discoveredDay: number;
  description: string;
  icon: string;
}

export interface Gadget {
  id: string;
  name: string;
  cost: number;
  unlocked: boolean;
  desc: string;
  effectDesc: string;
  icon: string;
}

export interface CharacterVIP {
  id: string;
  name: string;
  title: string;
  series: string; // e.g., 哆啦A夢, 小超人帕門, 奇天烈大百科, 超能力魔美, 大耳鼠
  favoriteFlavor: FlavorType;
  dialogue: string;
  avatarBg: string;
  avatarEmoji: string;
  rewardText: string;
  visitCount: number;
  unlocked: boolean;
}

export interface ShopFurniture {
  id: string;
  name: string;
  category: 'table' | 'display' | 'decor' | 'kitchen';
  level: number;
  cost: number;
  bonusDesc: string;
  reputationBonus: number;
  speedBonus: number;
  icon: string;
}

export interface ExpeditionLocation {
  id: string;
  name: string;
  desc: string;
  cost: number; // stamina or travel fee
  unlockedWithGadget?: string; // requires Anywhere Door etc.
  possibleIngredients: string[];
  durationSeconds: number;
  icon: string;
}

export interface ActiveCustomer {
  id: string;
  name: string;
  isVip: boolean;
  vipData?: CharacterVIP;
  x: number; // 0 to 100%
  y: number; // 0 to 100%
  targetX: number;
  targetY: number;
  state: 'entering' | 'waiting_order' | 'eating' | 'paying' | 'leaving';
  tableIndex?: number;
  orderRecipe?: Recipe;
  patience: number; // 0 - 100
  timer: number;
  dialogue?: string;
  bubbleEmoji?: string;
  skinColor: string;
  shirtColor: string;
}

export interface DayReport {
  day: number;
  totalIncome: number;
  totalExpenses: number;
  customersServed: number;
  topSellingDish: string;
  vipsVisited: string[];
  reputationGained: number;
}

export interface GameState {
  day: number;
  timeOfDay: number; // 08:00 to 18:00 represented in minutes (480 to 1080)
  isShopOpen: boolean;
  gameSpeed: 1 | 2 | 4;
  money: number;
  reputation: number;
  shopLevel: number;
  shopName: string;
  inventory: Record<string, number>;
  menu: Recipe[];
  gadgets: Record<string, Gadget>;
  vips: Record<string, CharacterVIP>;
  furniture: Record<string, ShopFurniture>;
  dailyHistory: DayReport[];
  currentDayReport: DayReport;
  activeCustomers: ActiveCustomer[];
  lastMessage: string | null;
  soundEnabled: boolean;
}
