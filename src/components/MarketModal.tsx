import React, { useState } from 'react';
import { GameState } from '../types/game';
import { INITIAL_INGREDIENTS } from '../data/gameData';
import { X, ShoppingBag, Plus, Minus, Check } from 'lucide-react';
import { sound } from '../utils/audio';

interface MarketModalProps {
  gameState: GameState;
  onClose: () => void;
  onBuyIngredient: (ingredientId: string, amount: number) => void;
}

export const MarketModal: React.FC<MarketModalProps> = ({
  gameState,
  onClose,
  onBuyIngredient,
}) => {
  const { money, inventory } = gameState;
  const [purchaseAmounts, setPurchaseAmounts] = useState<Record<string, number>>({});

  const handleAmountChange = (id: string, delta: number) => {
    sound.playClick();
    setPurchaseAmounts((prev) => {
      const current = prev[id] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleBuy = (id: string, price: number) => {
    const qty = purchaseAmounts[id] || 1;
    const totalCost = price * qty;
    if (money >= totalCost) {
      sound.playCoin();
      onBuyIngredient(id, qty);
    }
  };

  const ingredientsList = Object.values(INITIAL_INGREDIENTS);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-[#fef9f0] border-4 border-amber-950 rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="bg-amber-700 text-amber-50 px-4 py-3 border-b-4 border-amber-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🛒</span>
            <div>
              <h2 className="text-base md:text-lg font-black tracking-wide">
                小鎮食材批發行 · 大雄媽媽的採購清單
              </h2>
              <p className="text-xs text-amber-200">
                採購優質麵粉、紅豆餡與新鮮水果，備齊食材才能滿足客人的點單！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded-lg bg-amber-800 hover:bg-amber-900 border border-amber-950 text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Current Funds Bar */}
        <div className="bg-amber-100/90 px-4 py-2 border-b-2 border-amber-900/30 flex items-center justify-between text-xs font-bold text-amber-950">
          <span>可支配資金：</span>
          <span className="font-pixel text-base text-amber-900">¥{money.toLocaleString()}</span>
        </div>

        {/* Ingredients Grid */}
        <div className="p-4 overflow-y-auto space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ingredientsList.map((item) => {
              const currentStock = inventory[item.id] || 0;
              const qty = purchaseAmounts[item.id] || 1;
              const totalCost = item.cost * qty;
              const canAfford = money >= totalCost;

              return (
                <div
                  key={item.id}
                  className="bg-white p-3 rounded-xl border-2 border-amber-950/40 hover:border-amber-950 flex flex-col justify-between shadow-xs transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{item.icon}</span>
                        <div>
                          <div className="text-xs md:text-sm font-black text-amber-950">
                            {item.name}
                          </div>
                          <div className="text-[10px] text-amber-700">
                            ★{item.quality} 星級 · {item.flavor}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-pixel font-bold text-amber-900 text-sm">
                          ¥{item.cost}
                        </div>
                        <div className="text-[10px] text-amber-600">單價/份</div>
                      </div>
                    </div>

                    <p className="text-[10px] text-amber-900/80 mt-1.5 line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-amber-900/20 flex items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-amber-950">
                      當前庫存: <span className="text-amber-700">{currentStock}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Qty Selector */}
                      <div className="flex items-center border border-amber-900 rounded-lg overflow-hidden bg-amber-50">
                        <button
                          type="button"
                          onClick={() => handleAmountChange(item.id, -1)}
                          className="px-1.5 py-0.5 hover:bg-amber-200 text-amber-950 font-bold text-xs"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2 text-xs font-bold text-amber-950 tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAmountChange(item.id, 1)}
                          className="px-1.5 py-0.5 hover:bg-amber-200 text-amber-950 font-bold text-xs"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Buy Button */}
                      <button
                        type="button"
                        onClick={() => handleBuy(item.id, item.cost)}
                        disabled={!canAfford}
                        className={`px-3 py-1 rounded-lg text-xs font-black kairo-btn text-white flex items-center gap-1 ${
                          canAfford
                            ? 'bg-amber-700 hover:bg-amber-600 cursor-pointer shadow'
                            : 'bg-stone-400 cursor-not-allowed opacity-70'
                        }`}
                      >
                        <ShoppingBag size={13} />
                        <span>¥{totalCost} 購買</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
