import React from 'react';
import { CharacterVIP } from '../types/game';
import { X, Sparkles, Heart } from 'lucide-react';
import { sound } from '../utils/audio';

interface VipDialogueToastProps {
  vip: CharacterVIP;
  onClose: () => void;
}

export const VipDialogueToast: React.FC<VipDialogueToastProps> = ({ vip, onClose }) => {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[92%] select-none animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-[#fef9f0] border-4 border-amber-950 rounded-2xl shadow-2xl p-3 md:p-4 flex items-start gap-3 relative">
        {/* Character Avatar */}
        <div
          className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl border-3 border-amber-950 flex items-center justify-center text-3xl md:text-4xl shadow shrink-0 ${vip.avatarBg}`}
        >
          {vip.avatarEmoji}
        </div>

        {/* Text Area */}
        <div className="flex-1 pr-6">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs bg-amber-900 text-amber-50 font-bold px-1.5 py-0.2 rounded">
              {vip.series}
            </span>
            <h4 className="text-sm md:text-base font-black text-amber-950">
              {vip.name}
            </h4>
            <span className="text-[10px] text-amber-700">({vip.title})</span>
          </div>

          <p className="text-xs md:text-sm text-amber-900 mt-1 font-medium leading-snug">
            {vip.dialogue}
          </p>

          <div className="mt-2 text-[10px] md:text-xs font-bold text-emerald-800 flex items-center gap-1">
            <Sparkles size={12} />
            <span>{vip.rewardText}</span>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-2 right-2 p-1 rounded-lg text-amber-800 hover:text-amber-950 hover:bg-amber-200"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};
