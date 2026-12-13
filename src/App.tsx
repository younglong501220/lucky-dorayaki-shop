/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { GameState, Recipe, CharacterVIP, ActiveCustomer, DayReport } from './types/game';
import shopBanner from './assets/images/shop_banner.svg';
import showcaseImg from './assets/images/dorayaki_showcase.webp';
import {
  INITIAL_INGREDIENTS,
  INITIAL_RECIPES,
  ALL_GADGETS,
  ALL_VIPS,
  ALL_FURNITURE,
} from './data/gameData';
import { HeaderHUD } from './components/HeaderHUD';
import { ShopCanvas } from './components/ShopCanvas';
import { DevelopmentModal } from './components/DevelopmentModal';
import { GadgetModal } from './components/GadgetModal';
import { MarketModal } from './components/MarketModal';
import { ExpeditionModal } from './components/ExpeditionModal';
import { ShopUpgradeModal } from './components/ShopUpgradeModal';
import { RecipeBookModal } from './components/RecipeBookModal';
import { DaySummaryModal } from './components/DaySummaryModal';
import { VipDialogueToast } from './components/VipDialogueToast';
import { sound } from './utils/audio';
import {
  ChefHat,
  ShoppingBag,
  DoorClosed,
  Compass,
  Hammer,
  BookOpen,
  Sparkles,
  RefreshCw,
  Utensils,
  Award,
} from 'lucide-react';

const STORAGE_KEY = 'dorayaki_shop_save_v2';

const createInitialState = (): GameState => {
  const initialInventory: Record<string, number> = {};
  Object.values(INITIAL_INGREDIENTS).forEach((ing) => {
    initialInventory[ing.id] = ing.stock;
  });

  return {
    day: 1,
    timeOfDay: 540, // 09:00 AM
    isShopOpen: false,
    gameSpeed: 1,
    money: 680,
    reputation: 15,
    shopLevel: 1,
    shopName: '招福銅鑼燒老鋪',
    inventory: initialInventory,
    menu: [...INITIAL_RECIPES],
    gadgets: JSON.parse(JSON.stringify(ALL_GADGETS)),
    vips: JSON.parse(JSON.stringify(ALL_VIPS)),
    furniture: JSON.parse(JSON.stringify(ALL_FURNITURE)),
    dailyHistory: [],
    currentDayReport: {
      day: 1,
      totalIncome: 0,
      totalExpenses: 0,
      customersServed: 0,
      topSellingDish: '經典紅豆銅鑼燒',
      vipsVisited: [],
      reputationGained: 0,
    },
    activeCustomers: [],
    lastMessage: '歡迎來到銅鑼燒老鋪！請先研發甜點或採購食材，隨後點擊「開店營業」！',
    soundEnabled: true,
  };
};

// Bring saves from the earlier version up to date (renamed helpers, regulars and texts)
const LEGACY_IDS: Record<string, string> = {
  big_light: 'puff_ladle', anywhere_door: 'treasure_map', time_furoshiki: 'fresh_box', take_copter: 'delivery_kite',
  beckoning_cat: 'lucky_cat', doubler_baibain: 'twin_yeast',
  nobita: 'atsushi', shizuka: 'yuki', gian: 'goro', suneo: 'leo', perman1: 'captain', kiteretsu: 'inventor',
  mami: 'magician', chimpui: 'alien', dorami: 'grandma', dora_candy: 'rainbow_candy',
};
const LEGACY_TEXT: [string, string][] = [
  ['哆啦A夢的銅鑼燒店', '招福銅鑼燒老鋪'], ['主廚哆啦A夢', '主廚小柴'], ['哆啦A夢', '小柴主廚'], ['野比大雄', '阿哲'], ['大雄', '阿哲'],
];
function migrateSave(saved: GameState): GameState {
  const remap = <T extends { unlocked?: boolean; visitCount?: number }>(old: Record<string, T> | undefined, fresh: Record<string, T>) => {
    const out: Record<string, T> = JSON.parse(JSON.stringify(fresh));
    Object.entries(old || {}).forEach(([key, value]) => {
      const id = LEGACY_IDS[key] || key;
      if (out[id]) out[id] = { ...out[id], unlocked: value.unlocked, visitCount: value.visitCount ?? out[id].visitCount };
    });
    return out;
  };
  let text = JSON.stringify({ ...saved, gadgets: undefined, vips: undefined });
  LEGACY_TEXT.forEach(([from, to]) => { text = text.split(from).join(to); });
  Object.entries(LEGACY_IDS).forEach(([from, to]) => { text = text.split(`"${from}"`).join(`"${to}"`); });
  const migrated = JSON.parse(text) as GameState;
  migrated.gadgets = remap(saved.gadgets as never, ALL_GADGETS as never);
  migrated.vips = remap(saved.vips as never, ALL_VIPS as never);
  return migrated;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return migrateSave(JSON.parse(saved));
      }
    } catch {
      // Fallback
    }
    return createInitialState();
  });

  // Active Modals
  const [modalType, setModalType] = useState<
    'dev' | 'market' | 'gadgets' | 'expedition' | 'upgrade' | 'book' | null
  >(null);
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [activeVipToast, setActiveVipToast] = useState<CharacterVIP | null>(null);

  // Sync sound setting
  useEffect(() => {
    sound.enabled = gameState.soundEnabled;
  }, [gameState.soundEnabled]);

  // Auto save to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // ignore
    }
  }, [gameState]);

  // Main Game Loop when shop is open
  useEffect(() => {
    if (!gameState.isShopOpen) return;

    const intervalTime = 1000 / gameState.gameSpeed;
    const interval = setInterval(() => {
      setGameState((prev) => {
        if (!prev.isShopOpen) return prev;

        const nextTime = prev.timeOfDay + 3; // +3 minutes per tick

        // If day ends at 18:00 (1080)
        if (nextTime >= 1080) {
          sound.playCookSuccess();
          setShowSummary(true);
          return {
            ...prev,
            isShopOpen: false,
            timeOfDay: 1080,
            activeCustomers: [],
            lastMessage: `第 ${prev.day} 天營業圓滿結束！日報已結算完畢。`,
          };
        }

        // Spawn customer check
        let updatedCustomers = [...prev.activeCustomers];
        let newMoney = prev.money;
        let newReputation = prev.reputation;
        let newDayReport = { ...prev.currentDayReport };
        let newMenu = [...prev.menu];
        let newVips = { ...prev.vips };
        let latestMsg = prev.lastMessage;

        // Random chance to spawn customer if under capacity
        const hasBeckoningCat = prev.gadgets['lucky_cat']?.unlocked;
        const maxCapacity = 4 + (prev.furniture['tatami_table']?.level || 1) * 2;
        const spawnChance = hasBeckoningCat ? 0.45 : 0.3;

        if (updatedCustomers.length < maxCapacity && Math.random() < spawnChance && prev.menu.length > 0) {
          sound.playBell();
          const isVipSpawn = Math.random() < 0.28;
          let vipData: CharacterVIP | undefined = undefined;

          if (isVipSpawn) {
            const allVipKeys = Object.keys(newVips);
            const chosenKey = allVipKeys[Math.floor(Math.random() * allVipKeys.length)];
            vipData = newVips[chosenKey];
          }

          // Pick order
          let chosenRecipe = prev.menu[Math.floor(Math.random() * prev.menu.length)];
          if (vipData) {
            const matching = prev.menu.find((m) => m.flavor === vipData?.favoriteFlavor);
            if (matching) chosenRecipe = matching;
          }

          const newCustomer: ActiveCustomer = {
            id: `cust_${Date.now()}_${Math.random()}`,
            name: vipData ? vipData.name : '小鎮街坊',
            isVip: !!vipData,
            vipData: vipData,
            x: 8,
            y: 45,
            targetX: 30 + Math.random() * 40,
            targetY: 65 + Math.random() * 20,
            state: 'entering',
            orderRecipe: chosenRecipe,
            patience: 100,
            timer: 0,
            bubbleEmoji: '💭',
            skinColor: 'bg-amber-200',
            shirtColor: ['bg-blue-500', 'bg-red-500', 'bg-emerald-500', 'bg-purple-500'][
              Math.floor(Math.random() * 4)
            ],
          };

          updatedCustomers.push(newCustomer);
        }

        // Update existing customers states
        const nextCustomers: ActiveCustomer[] = [];
        for (const cust of updatedCustomers) {
          const c = { ...cust, timer: cust.timer + 1 };

          if (c.state === 'entering') {
            c.x = Math.min(c.targetX, c.x + 3);
            c.y = Math.min(c.targetY, c.y + 2);
            if (c.timer > 3) {
              c.state = 'waiting_order';
              c.bubbleEmoji = c.orderRecipe?.icon || '🥞';
            }
            nextCustomers.push(c);
          } else if (c.state === 'waiting_order') {
            // The chef cooks and serves!
            if (c.timer > 7) {
              c.state = 'eating';
              c.bubbleEmoji = '😋';
              sound.playBite();

              // Calculate price & profit
              const dishPrice = c.orderRecipe ? c.orderRecipe.price : 60;
              newMoney += dishPrice;
              newDayReport.totalIncome += dishPrice;
              newDayReport.customersServed += 1;
              sound.playCoin();

              // Update sold count
              if (c.orderRecipe) {
                newMenu = newMenu.map((m) =>
                  m.id === c.orderRecipe?.id ? { ...m, soldCount: m.soldCount + 1 } : m
                );
              }

              // VIP reaction
              if (c.isVip && c.vipData) {
                newReputation += 3;
                newDayReport.reputationGained += 3;
                if (!newDayReport.vipsVisited.includes(c.vipData.name)) {
                  newDayReport.vipsVisited.push(c.vipData.name);
                }
                newVips[c.vipData.id] = {
                  ...c.vipData,
                  visitCount: c.vipData.visitCount + 1,
                  unlocked: true,
                };
                setActiveVipToast(c.vipData);
                latestMsg = `🌟 特別顧客【${c.vipData.name}】光臨了！「${c.vipData.dialogue.slice(0, 18)}...」`;
              } else {
                newReputation += 1;
                newDayReport.reputationGained += 1;
              }
            }
            nextCustomers.push(c);
          } else if (c.state === 'eating') {
            if (c.timer > 14) {
              c.state = 'leaving';
              c.bubbleEmoji = '❤️';
            }
            nextCustomers.push(c);
          } else if (c.state === 'leaving') {
            c.x -= 4;
            c.y -= 2;
            if (c.x > 0) {
              nextCustomers.push(c);
            }
          }
        }

        // Random Take-copter Delivery Order
        if (prev.gadgets['delivery_kite']?.unlocked && Math.random() < 0.08) {
          sound.playCoin();
          const deliveryBonus = Math.floor(Math.random() * 80) + 120;
          newMoney += deliveryBonus;
          newDayReport.totalIncome += deliveryBonus;
          latestMsg = `🪁 風箏外送隊完成了一筆外送訂單！獲得 ¥${deliveryBonus} 報酬！`;
        }

        return {
          ...prev,
          timeOfDay: nextTime,
          money: newMoney,
          reputation: newReputation,
          currentDayReport: newDayReport,
          menu: newMenu,
          vips: newVips,
          activeCustomers: nextCustomers,
          lastMessage: latestMsg,
        };
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [gameState.isShopOpen, gameState.gameSpeed]);

  // Actions
  const handleToggleShop = () => {
    if (gameState.isShopOpen) {
      // Manual close
      setShowSummary(true);
      setGameState((prev) => ({
        ...prev,
        isShopOpen: false,
        activeCustomers: [],
      }));
    } else {
      if (gameState.menu.length === 0) {
        alert('請先在研發室研發至少一款銅鑼燒甜點！');
        return;
      }
      setGameState((prev) => ({
        ...prev,
        isShopOpen: true,
        lastMessage: '🔔 銅鑼燒店開始營業囉！香味傳遍了整條商店街～',
      }));
    }
  };

  const handleNextDay = () => {
    setShowSummary(false);
    setGameState((prev) => ({
      ...prev,
      day: prev.day + 1,
      timeOfDay: 540, // 09:00
      isShopOpen: false,
      dailyHistory: [...prev.dailyHistory, prev.currentDayReport],
      currentDayReport: {
        day: prev.day + 1,
        totalIncome: 0,
        totalExpenses: 0,
        customersServed: 0,
        topSellingDish: prev.menu[0]?.name || '經典紅豆銅鑼燒',
        vipsVisited: [],
        reputationGained: 0,
      },
      lastMessage: `第 ${prev.day + 1} 天開始！早晨空氣真清新，先採購今日的食材吧！`,
    }));
  };

  const handleAddRecipe = (newRecipe: Recipe) => {
    setGameState((prev) => {
      // Deduct ingredients
      const newInv = { ...prev.inventory };
      newInv[newRecipe.baseIngredient] = Math.max(0, (newInv[newRecipe.baseIngredient] || 0) - 1);
      newInv[newRecipe.fillingIngredient] = Math.max(0, (newInv[newRecipe.fillingIngredient] || 0) - 1);
      if (newRecipe.toppingIngredient) {
        newInv[newRecipe.toppingIngredient] = Math.max(0, (newInv[newRecipe.toppingIngredient] || 0) - 1);
      }

      return {
        ...prev,
        inventory: newInv,
        menu: [newRecipe, ...prev.menu],
        reputation: prev.reputation + 5,
        lastMessage: `✨ 成功研發新甜點【${newRecipe.name}】！人氣度 +5！`,
      };
    });
  };

  const handleBuyIngredient = (ingId: string, amount: number) => {
    setGameState((prev) => {
      const ing = INITIAL_INGREDIENTS[ingId];
      if (!ing) return prev;
      const totalCost = ing.cost * amount;
      if (prev.money < totalCost) return prev;

      return {
        ...prev,
        money: prev.money - totalCost,
        inventory: {
          ...prev.inventory,
          [ingId]: (prev.inventory[ingId] || 0) + amount,
        },
        lastMessage: `🛒 成功進貨 ${amount} 份【${ing.name}】！花費 ¥${totalCost}`,
      };
    });
  };

  const handleUnlockGadget = (gadgetId: string) => {
    setGameState((prev) => {
      const gadget = prev.gadgets[gadgetId];
      if (!gadget || prev.money < gadget.cost) return prev;

      return {
        ...prev,
        money: prev.money - gadget.cost,
        gadgets: {
          ...prev.gadgets,
          [gadgetId]: { ...gadget, unlocked: true },
        },
        reputation: prev.reputation + 8,
        lastMessage: `🎉 柴犬奶奶傳下了【${gadget.name}】！祖傳廚具功能已永久生效！`,
      };
    });
  };

  const handleExpeditionComplete = (locationId: string, gathered: Record<string, number>) => {
    setGameState((prev) => {
      const newInv = { ...prev.inventory };
      Object.entries(gathered).forEach(([id, count]) => {
        newInv[id] = (newInv[id] || 0) + count;
      });

      return {
        ...prev,
        inventory: newInv,
        reputation: prev.reputation + 4,
        lastMessage: `⛰️ 探險大豐收！採集到的珍貴食材已順利入庫！`,
      };
    });
  };

  const handleUpgradeFurniture = (furnitureId: string) => {
    setGameState((prev) => {
      const item = prev.furniture[furnitureId];
      if (!item) return prev;
      const upgradeCost = Math.round(item.cost * (item.level + 1) * 1.2);
      if (prev.money < upgradeCost) return prev;

      return {
        ...prev,
        money: prev.money - upgradeCost,
        furniture: {
          ...prev.furniture,
          [furnitureId]: { ...item, level: item.level + 1 },
        },
        reputation: prev.reputation + item.reputationBonus,
        lastMessage: `🔨 店鋪擴建完成！【${item.name}】已升級，顧客體驗大幅改善！`,
      };
    });
  };

  const handleResetGame = () => {
    if (confirm('確定要重新開始全新一局嗎？這將重置所有進度與存檔！')) {
      sound.playClick();
      localStorage.removeItem(STORAGE_KEY);
      setGameState(createInitialState());
    }
  };

  return (
    <div className="min-h-screen bg-[#f7eedd] text-amber-950 flex flex-col font-sans select-none pb-12">
      {/* Top Navigation HUD */}
      <HeaderHUD
        gameState={gameState}
        onToggleShop={handleToggleShop}
        onSpeedChange={(speed) => setGameState((prev) => ({ ...prev, gameSpeed: speed }))}
        onToggleSound={() =>
          setGameState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
        onOpenTutorial={() => setModalType('book')}
      />

      {/* Main Game Container */}
      <main className="max-w-6xl w-full mx-auto px-3 sm:px-4 py-4 flex-1 space-y-4">
        {/* Banner with retro Japanese shop illustration（手機上隱藏，店名已在頂部列，讓店面與操作鈕直接出現在第一屏） */}
        <div className="relative rounded-2xl overflow-hidden border-4 border-amber-950 shadow-xl bg-amber-900 h-28 md:h-36 hidden sm:flex items-center justify-between px-5 text-white">
          <div className="absolute inset-0 opacity-40 mix-blend-overlay">
            <img
              src={shopBanner}
              alt="Dorayaki Shop Banner"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="relative z-10 max-w-xl">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs bg-red-600 text-white font-bold px-2 py-0.5 rounded-full border border-amber-950 shadow-xs">
                原創經營物語
              </span>
              <span className="text-xs text-amber-200">
                招福どら焼き屋さん物語
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight text-amber-100">
              {gameState.shopName}
            </h2>
            <p className="text-xs text-amber-200 mt-1 line-clamp-1">
              採集頂級食材、烘烤香甜銅鑼燒、善用祖傳神奇廚具，打造商店街最受歡迎的日式點心老鋪！
            </p>
          </div>

          <div className="relative z-10 hidden sm:flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] text-amber-300">名店等級</div>
              <div className="text-lg font-pixel font-bold text-yellow-300">
                Lv.{gameState.shopLevel} 老鋪
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl border-2 border-amber-950 overflow-hidden bg-white/20 shadow">
              <img
                src={showcaseImg}
                alt="Wagashi"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        {/* Real-time Shop Viewport */}
        <section className="space-y-2">
          <ShopCanvas
            gameState={gameState}
            onCustomerClick={(cust) => {
              if (cust.isVip && cust.vipData) {
                sound.playClick();
                setActiveVipToast(cust.vipData);
              }
            }}
          />
        </section>

        {/* Live Event Ticker / Message */}
        {gameState.lastMessage && (
          <div className="bg-[#fff9ef] border-2 border-amber-900/60 rounded-xl px-4 py-2 text-xs font-bold text-amber-950 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-base animate-pulse">📢</span>
              <span>{gameState.lastMessage}</span>
            </div>
            <span className="text-[10px] text-amber-700 hidden sm:inline">
              招福甜點物語 · 自動即時存檔中
            </span>
          </div>
        )}

        {/* Bottom Operation Dock (management bar) */}
        <nav className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
          {/* 1. Recipe Development */}
          <button
            onClick={() => {
              sound.playClick();
              setModalType('dev');
            }}
            className="p-3 rounded-2xl bg-[#fdf5e6] hover:bg-amber-100 border-3 border-amber-950 shadow-md kairo-btn flex flex-col items-center justify-center text-center gap-1.5 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
              🍳
            </div>
            <div>
              <div className="text-xs font-black text-amber-950">點心研發</div>
              <div className="text-[10px] text-amber-700">創作新銅鑼燒</div>
            </div>
          </button>

          {/* 2. Buy Ingredients */}
          <button
            onClick={() => {
              sound.playClick();
              setModalType('market');
            }}
            className="p-3 rounded-2xl bg-[#fdf5e6] hover:bg-amber-100 border-3 border-amber-950 shadow-md kairo-btn flex flex-col items-center justify-center text-center gap-1.5 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
              🛒
            </div>
            <div>
              <div className="text-xs font-black text-amber-950">食材採購</div>
              <div className="text-[10px] text-amber-700">批發麵粉紅豆</div>
            </div>
          </button>

          {/* 3. 4D Secret Gadgets */}
          <button
            onClick={() => {
              sound.playClick();
              setModalType('gadgets');
            }}
            className="p-3 rounded-2xl bg-[#fdf5e6] hover:bg-amber-100 border-3 border-amber-950 shadow-md kairo-btn flex flex-col items-center justify-center text-center gap-1.5 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
              🚪
            </div>
            <div>
              <div className="text-xs font-black text-amber-950">秘密道具</div>
              <div className="text-[10px] text-sky-800">祖傳廚具</div>
            </div>
          </button>

          {/* 4. Anywhere Door Expedition */}
          <button
            onClick={() => {
              sound.playClick();
              setModalType('expedition');
            }}
            className="p-3 rounded-2xl bg-[#fdf5e6] hover:bg-amber-100 border-3 border-amber-950 shadow-md kairo-btn flex flex-col items-center justify-center text-center gap-1.5 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
              ⛰️
            </div>
            <div>
              <div className="text-xs font-black text-amber-950">後山探險</div>
              <div className="text-[10px] text-emerald-800">採集珍稀食材</div>
            </div>
          </button>

          {/* 5. Shop Renovation & Decor */}
          <button
            onClick={() => {
              sound.playClick();
              setModalType('upgrade');
            }}
            className="p-3 rounded-2xl bg-[#fdf5e6] hover:bg-amber-100 border-3 border-amber-950 shadow-md kairo-btn flex flex-col items-center justify-center text-center gap-1.5 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-800 text-white flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
              🔨
            </div>
            <div>
              <div className="text-xs font-black text-amber-950">裝潢改建</div>
              <div className="text-[10px] text-amber-800">茶席設施升級</div>
            </div>
          </button>

          {/* 6. Recipe Book & VIP Album */}
          <button
            onClick={() => {
              sound.playClick();
              setModalType('book');
            }}
            className="p-3 rounded-2xl bg-[#fdf5e6] hover:bg-amber-100 border-3 border-amber-950 shadow-md kairo-btn flex flex-col items-center justify-center text-center gap-1.5 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-red-700 text-white flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
              📖
            </div>
            <div>
              <div className="text-xs font-black text-amber-950">點心名冊</div>
              <div className="text-[10px] text-red-800">圖鑑與常客錄</div>
            </div>
          </button>
        </nav>

        {/* Footer info & Reset option */}
        <footer className="pt-6 border-t-2 border-amber-900/20 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-800/80">
          <div>
            <span>《招福銅鑼燒老鋪物語》原創像素經營遊戲</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleResetGame}
              className="flex items-center gap-1 text-rose-700 hover:text-rose-900 hover:underline"
            >
              <RefreshCw size={13} />
              <span>重新開始新遊戲</span>
            </button>
          </div>
        </footer>
      </main>

      {/* MODALS */}
      {modalType === 'dev' && (
        <DevelopmentModal
          gameState={gameState}
          onClose={() => setModalType(null)}
          onAddRecipe={handleAddRecipe}
        />
      )}

      {modalType === 'market' && (
        <MarketModal
          gameState={gameState}
          onClose={() => setModalType(null)}
          onBuyIngredient={handleBuyIngredient}
        />
      )}

      {modalType === 'gadgets' && (
        <GadgetModal
          gameState={gameState}
          onClose={() => setModalType(null)}
          onUnlockGadget={handleUnlockGadget}
        />
      )}

      {modalType === 'expedition' && (
        <ExpeditionModal
          gameState={gameState}
          onClose={() => setModalType(null)}
          onExpeditionComplete={handleExpeditionComplete}
        />
      )}

      {modalType === 'upgrade' && (
        <ShopUpgradeModal
          gameState={gameState}
          onClose={() => setModalType(null)}
          onUpgradeFurniture={handleUpgradeFurniture}
        />
      )}

      {modalType === 'book' && (
        <RecipeBookModal gameState={gameState} onClose={() => setModalType(null)} />
      )}

      {/* Daily Summary Modal */}
      {showSummary && (
        <DaySummaryModal report={gameState.currentDayReport} onNextDay={handleNextDay} />
      )}

      {/* VIP Character Toast */}
      {activeVipToast && (
        <VipDialogueToast vip={activeVipToast} onClose={() => setActiveVipToast(null)} />
      )}
    </div>
  );
}
