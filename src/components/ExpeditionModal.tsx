import React, { useState, useEffect } from 'react';
import { GameState, ExpeditionLocation } from '../types/game';
import { EXPEDITION_LOCATIONS, INITIAL_INGREDIENTS } from '../data/gameData';
import { X, Compass, Clock, Check, Sparkles, AlertCircle } from 'lucide-react';
import { sound } from '../utils/audio';

interface ExpeditionModalProps {
  gameState: GameState;
  onClose: () => void;
  onExpeditionComplete: (locationId: string, gatheredItems: Record<string, number>) => void;
}

export const ExpeditionModal: React.FC<ExpeditionModalProps> = ({
  gameState,
  onClose,
  onExpeditionComplete,
}) => {
  const { money, gadgets } = gameState;
  const [activeExpedition, setActiveExpedition] = useState<{
    locationId: string;
    remainingSeconds: number;
    totalSeconds: number;
  } | null>(null);

  const [harvestResult, setHarvestResult] = useState<{
    locationName: string;
    items: { name: string; icon: string; count: number }[];
  } | null>(null);

  // Timer countdown effect
  useEffect(() => {
    if (!activeExpedition) return;

    if (activeExpedition.remainingSeconds <= 0) {
      // Expedition completed!
      const loc = EXPEDITION_LOCATIONS.find(l => l.id === activeExpedition.locationId);
      if (loc) {
        sound.playCookSuccess();
        const gathered: Record<string, number> = {};
        const itemsSummary: { name: string; icon: string; count: number }[] = [];

        loc.possibleIngredients.forEach((ingId) => {
          const count = Math.floor(Math.random() * 3) + 2; // 2 to 4 items
          gathered[ingId] = count;
          const info = INITIAL_INGREDIENTS[ingId];
          if (info) {
            itemsSummary.push({ name: info.name, icon: info.icon, count });
          }
        });

        setHarvestResult({
          locationName: loc.name,
          items: itemsSummary,
        });

        onExpeditionComplete(loc.id, gathered);
      }
      setActiveExpedition(null);
      return;
    }

    const timer = setInterval(() => {
      setActiveExpedition(prev => {
        if (!prev) return null;
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeExpedition]);

  const handleStartExpedition = (loc: ExpeditionLocation) => {
    if (money < loc.cost || activeExpedition) return;
    sound.playClick();
    setActiveExpedition({
      locationId: loc.id,
      remainingSeconds: loc.durationSeconds,
      totalSeconds: loc.durationSeconds,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-[#fef9f0] border-4 border-amber-950 rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-emerald-800 text-white px-4 py-3 border-b-4 border-amber-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⛰️</span>
            <div>
              <h2 className="text-base md:text-lg font-black tracking-wide">
                食材產地探險 · 秘境地圖大採集
              </h2>
              <p className="text-xs text-emerald-200">
                派遣阿哲與小柴主廚前往各地秘境，採集罕見頂級食材！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded-lg bg-emerald-900 hover:bg-emerald-950 border border-amber-950 text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-4">
          {/* Active Expedition In Progress Banner */}
          {activeExpedition && (
            <div className="bg-emerald-100 border-2 border-emerald-600 rounded-xl p-3 flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-2">
                <span className="text-2xl animate-spin">🧭</span>
                <div>
                  <div className="text-xs font-black text-emerald-950">
                    阿哲與小柴主廚正在探險途中...
                  </div>
                  <div className="text-[11px] text-emerald-800">
                    預計採集倒數：{activeExpedition.remainingSeconds} 秒
                  </div>
                </div>
              </div>
              <div className="w-24 bg-white rounded-full h-3 border border-emerald-900 overflow-hidden">
                <div
                  className="bg-emerald-600 h-full transition-all duration-1000"
                  style={{
                    width: `${
                      ((activeExpedition.totalSeconds - activeExpedition.remainingSeconds) /
                        activeExpedition.totalSeconds) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Harvest Result Celebration */}
          {harvestResult && (
            <div className="bg-amber-100 border-2 border-amber-600 rounded-xl p-3 text-center space-y-2">
              <div className="text-2xl">🎉 探險凱旋而歸！</div>
              <div className="text-xs font-bold text-amber-950">
                在【{harvestResult.locationName}】大豐收！獲得以下食材：
              </div>
              <div className="flex justify-center gap-3">
                {harvestResult.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white px-2.5 py-1.5 rounded-lg border border-amber-900 flex items-center gap-1.5 shadow-sm"
                  >
                    <span className="text-base">{item.icon}</span>
                    <span className="text-xs font-bold text-amber-950">{item.name}</span>
                    <span className="text-xs font-pixel font-bold text-emerald-700">+{item.count}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setHarvestResult(null)}
                className="mt-1 px-4 py-1 text-xs font-bold bg-amber-700 hover:bg-amber-600 text-white rounded-lg kairo-btn"
              >
                太棒了！收進庫存
              </button>
            </div>
          )}

          {/* Expedition Locations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {EXPEDITION_LOCATIONS.map((loc) => {
              const isLockedByGadget =
                loc.unlockedWithGadget && !gadgets[loc.unlockedWithGadget]?.unlocked;
              const canAfford = money >= loc.cost;
              const isCurrent = activeExpedition?.locationId === loc.id;

              return (
                <div
                  key={loc.id}
                  className={`p-3 rounded-xl border-3 flex flex-col justify-between transition-all ${
                    isLockedByGadget
                      ? 'bg-stone-100 border-stone-300 opacity-60'
                      : 'bg-white border-amber-950/40 hover:border-amber-950 shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{loc.icon}</span>
                        <div>
                          <div className="text-xs md:text-sm font-black text-amber-950">
                            {loc.name}
                          </div>
                          <div className="text-[10px] text-amber-700">
                            路費 ¥{loc.cost} · 耗時 {loc.durationSeconds} 秒
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] text-amber-900 mt-2 leading-relaxed">
                      {loc.desc}
                    </p>

                    {/* Possible drops */}
                    <div className="mt-2.5">
                      <span className="text-[9px] font-bold text-amber-800">可能產出食材：</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {loc.possibleIngredients.map((ingId) => {
                          const ing = INITIAL_INGREDIENTS[ingId];
                          return (
                            <span
                              key={ingId}
                              className="text-[10px] bg-amber-50 border border-amber-300 px-1.5 py-0.5 rounded text-amber-950 flex items-center gap-1"
                            >
                              <span>{ing?.icon}</span>
                              <span>{ing?.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-amber-900/10 flex justify-end">
                    {isLockedByGadget ? (
                      <div className="flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded border border-rose-300">
                        <AlertCircle size={13} />
                        <span>需要祖傳廚具【秘境食材地圖】解鎖</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStartExpedition(loc)}
                        disabled={!canAfford || !!activeExpedition}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-black kairo-btn flex items-center gap-1.5 text-white ${
                          canAfford && !activeExpedition
                            ? 'bg-emerald-700 hover:bg-emerald-600 cursor-pointer shadow'
                            : 'bg-stone-400 cursor-not-allowed opacity-75'
                        }`}
                      >
                        <Compass size={14} />
                        <span>
                          {isCurrent
                            ? '探險中...'
                            : activeExpedition
                            ? '已有隊伍探險中'
                            : `出發採集 (¥${loc.cost})`}
                        </span>
                      </button>
                    )}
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
