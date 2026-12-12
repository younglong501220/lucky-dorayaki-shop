import React from 'react';
import { GameState, ShopFurniture } from '../types/game';
import { X, Hammer, ArrowUpCircle, Check } from 'lucide-react';
import { sound } from '../utils/audio';

interface ShopUpgradeModalProps {
  gameState: GameState;
  onClose: () => void;
  onUpgradeFurniture: (furnitureId: string) => void;
}

export const ShopUpgradeModal: React.FC<ShopUpgradeModalProps> = ({
  gameState,
  onClose,
  onUpgradeFurniture,
}) => {
  const { money, furniture, shopLevel } = gameState;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-[#fef9f0] border-4 border-amber-950 rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-amber-900 text-amber-50 px-4 py-3 border-b-4 border-amber-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔨</span>
            <div>
              <h2 className="text-base md:text-lg font-black tracking-wide">
                店鋪改裝與工藝設施 (商店街裝潢工務店)
              </h2>
              <p className="text-xs text-amber-200">
                增設雅緻日式茶座、升級純銅煎烤台，打造商店街最熱鬧的甜點名所！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded-lg bg-amber-950 hover:bg-black border border-amber-950 text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.values(furniture).map((item: ShopFurniture) => {
              const upgradeCost = Math.round(item.cost * (item.level + 1) * 1.2);
              const canAfford = money >= upgradeCost;

              return (
                <div
                  key={item.id}
                  className="bg-white p-3 rounded-xl border-3 border-amber-950/40 hover:border-amber-950 flex flex-col justify-between shadow-xs transition-all"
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
                            設施等級：Lv.{item.level} {item.level > 0 ? '✨ 已建置' : '尚未建造'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-amber-900 mt-2">
                      {item.bonusDesc}
                    </p>

                    <div className="mt-2 flex items-center gap-2 text-[10px] font-bold">
                      <span className="bg-yellow-100 text-yellow-900 px-2 py-0.5 rounded border border-yellow-400">
                        ⭐ 人氣加成 +{item.reputationBonus * (item.level + 1)}
                      </span>
                      {item.speedBonus > 0 && (
                        <span className="bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded border border-emerald-400">
                          ⚡ 速度 +{item.speedBonus}%
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-amber-900/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-950">
                      升級費用: <span className="font-pixel text-amber-900">¥{upgradeCost}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        if (canAfford) {
                          sound.playCookSuccess();
                          onUpgradeFurniture(item.id);
                        } else {
                          sound.playClick();
                        }
                      }}
                      disabled={!canAfford}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black kairo-btn flex items-center gap-1.5 text-white ${
                        canAfford
                          ? 'bg-amber-800 hover:bg-amber-700 cursor-pointer shadow'
                          : 'bg-stone-400 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <Hammer size={14} />
                      <span>{item.level === 0 ? '初次建造' : '擴建設施'}</span>
                    </button>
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
