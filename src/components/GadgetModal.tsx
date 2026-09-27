import React from 'react';
import { GameState, Gadget } from '../types/game';
import { X, Sparkles, Check, Lock } from 'lucide-react';
import { sound } from '../utils/audio';

interface GadgetModalProps {
  gameState: GameState;
  onClose: () => void;
  onUnlockGadget: (gadgetId: string) => void;
}

export const GadgetModal: React.FC<GadgetModalProps> = ({
  gameState,
  onClose,
  onUnlockGadget,
}) => {
  const { gadgets, money } = gameState;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-[#fef9f0] border-4 border-amber-950 rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="bg-sky-600 text-white px-4 py-3 border-b-4 border-amber-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🚪</span>
            <div>
              <h2 className="text-base md:text-lg font-black tracking-wide">
                哆啦A夢的四次元百寶袋 (ひみつ道具)
              </h2>
              <p className="text-xs text-sky-100">
                來自22世紀的未來高科技道具，協助銅鑼燒老鋪蓬勃發展！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded-lg bg-sky-700 hover:bg-sky-800 border border-amber-950 text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto space-y-4">
          {/* Visual Showcase Banner */}
          <div className="flex items-center gap-4 bg-sky-50 border-2 border-sky-300 rounded-xl p-3">
            <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-amber-950 shrink-0 bg-white shadow">
              <img
                src="/src/assets/images/secret_gadgets_icon_1790506790900.jpg"
                alt="Doraemon Secret Gadgets"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="text-xs text-sky-950">
              <div className="font-black text-sm text-sky-900 mb-0.5">
                ✨ 百寶袋道具專屬效果
              </div>
              <p className="text-sky-800 leading-relaxed">
                解鎖道具後將即刻生效！放大燈增加甜點份量、任意門帶你直達神秘食材產地、竹蜻蜓開啟空中外送訂單！
              </p>
            </div>
          </div>

          {/* Gadget List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.values(gadgets).map((gadget: Gadget) => {
              const isUnlocked = gadget.unlocked;
              const canAfford = money >= gadget.cost;

              return (
                <div
                  key={gadget.id}
                  className={`p-3 rounded-xl border-3 flex flex-col justify-between transition-all ${
                    isUnlocked
                      ? 'bg-amber-100/60 border-amber-800 shadow-sm'
                      : 'bg-white border-amber-950/40 hover:border-amber-950'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{gadget.icon}</span>
                        <div>
                          <h4 className="text-xs md:text-sm font-black text-amber-950">
                            {gadget.name}
                          </h4>
                          <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${
                            isUnlocked
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
                              : 'bg-amber-100 text-amber-900 border-amber-400'
                          }`}>
                            {isUnlocked ? '已獲得 · 運作中' : `需要 ¥${gadget.cost}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-amber-900 mt-2 italic">
                      {gadget.desc}
                    </p>

                    <div className="mt-2 text-xs font-bold text-sky-900 bg-sky-50 p-2 rounded-lg border border-sky-200">
                      ⚡ 道具效果：{gadget.effectDesc}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-amber-900/10 flex justify-end">
                    {isUnlocked ? (
                      <div className="flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-400">
                        <Check size={14} />
                        <span>百寶袋已收錄</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (canAfford) {
                            sound.playGadgetFanfare();
                            onUnlockGadget(gadget.id);
                          } else {
                            sound.playClick();
                          }
                        }}
                        disabled={!canAfford}
                        className={`px-4 py-1.5 rounded-xl text-xs font-black kairo-btn flex items-center gap-1.5 text-white ${
                          canAfford
                            ? 'bg-sky-600 hover:bg-sky-500 cursor-pointer shadow'
                            : 'bg-stone-400 cursor-not-allowed opacity-75'
                        }`}
                      >
                        {canAfford ? (
                          <>
                            <Sparkles size={14} />
                            <span>掏出道具 (花費 ¥{gadget.cost})</span>
                          </>
                        ) : (
                          <>
                            <Lock size={14} />
                            <span>資金不足 (差 ¥{gadget.cost - money})</span>
                          </>
                        )}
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
