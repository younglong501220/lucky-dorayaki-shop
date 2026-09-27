import React from 'react';
import { GameState } from '../types/game';
import { Play, Pause, FastForward, Volume2, VolumeX, Store, Sparkles, Award } from 'lucide-react';
import { sound } from '../utils/audio';

interface HeaderHUDProps {
  gameState: GameState;
  onToggleShop: () => void;
  onSpeedChange: (speed: 1 | 2 | 4) => void;
  onToggleSound: () => void;
  onOpenTutorial: () => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  gameState,
  onToggleShop,
  onSpeedChange,
  onToggleSound,
  onOpenTutorial,
}) => {
  const { day, timeOfDay, isShopOpen, money, reputation, gameSpeed, soundEnabled, shopName } = gameState;

  // Format time: 480 mins = 08:00, 1080 mins = 18:00
  const hours = Math.floor(timeOfDay / 60);
  const minutes = timeOfDay % 60;
  const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

  return (
    <header className="w-full bg-[#fdf8f0] border-b-4 border-amber-950 px-4 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-3 select-none">
      {/* Brand Title Zone (Zone 1) */}
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-blue-600 border-2 border-amber-950 flex items-center justify-center text-xl shadow-inner">
          🥞
        </div>
        <div>
          <h1 className="text-lg md:text-xl font-black text-amber-950 tracking-tight flex items-center gap-1.5">
            <span>{shopName}</span>
            <span className="text-xs bg-red-600 text-white font-bold px-1.5 py-0.5 rounded border border-amber-950">
              第 {day} 天
            </span>
          </h1>
        </div>
      </div>

      {/* Middle Game Stats HUD (Zone 2) */}
      <div className="flex items-center gap-3 md:gap-5 text-sm font-semibold">
        {/* Money */}
        <div className="flex items-center gap-1.5 bg-amber-100/80 px-2.5 py-1 rounded-lg border-2 border-amber-950 shadow-sm">
          <span className="text-base">🪙</span>
          <span className="text-amber-950 font-pixel font-bold tabular-nums text-base">
            ¥{money.toLocaleString()}
          </span>
        </div>

        {/* Reputation */}
        <div className="flex items-center gap-1.5 bg-yellow-100/90 px-2.5 py-1 rounded-lg border-2 border-amber-950 shadow-sm">
          <span className="text-amber-500 font-bold">⭐</span>
          <span className="text-amber-900 font-bold tabular-nums">
            {reputation} <span className="text-xs text-amber-700">人氣</span>
          </span>
        </div>

        {/* Clock */}
        <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-800 text-amber-900">
          <span className="text-xs">{isShopOpen ? '☀️' : '🌙'}</span>
          <span className="font-mono font-bold text-xs tabular-nums">{timeStr}</span>
        </div>
      </div>

      {/* Action Zone (Zone 3) */}
      <div className="flex items-center gap-2">
        {/* Sound toggle */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleSound();
          }}
          className="p-1.5 rounded-lg border-2 border-amber-950 bg-amber-100 hover:bg-amber-200 text-amber-900 shadow-sm transition-colors"
          title={soundEnabled ? '關閉音效' : '開啟音效'}
          aria-label="Sound Toggle"
        >
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        {/* Speed Controls (1x, 2x, 4x) */}
        {isShopOpen && (
          <div className="flex items-center border-2 border-amber-950 rounded-lg overflow-hidden bg-amber-100">
            <button
              onClick={() => onSpeedChange(1)}
              className={`px-2 py-1 text-xs font-bold ${
                gameSpeed === 1 ? 'bg-amber-800 text-white' : 'text-amber-950 hover:bg-amber-200'
              }`}
            >
              1x
            </button>
            <button
              onClick={() => onSpeedChange(2)}
              className={`px-2 py-1 text-xs font-bold border-l border-amber-950 ${
                gameSpeed === 2 ? 'bg-amber-800 text-white' : 'text-amber-950 hover:bg-amber-200'
              }`}
            >
              2x
            </button>
            <button
              onClick={() => onSpeedChange(4)}
              className={`px-2 py-1 text-xs font-bold border-l border-amber-950 ${
                gameSpeed === 4 ? 'bg-amber-800 text-white' : 'text-amber-950 hover:bg-amber-200'
              }`}
            >
              4x
            </button>
          </div>
        )}

        {/* Play / Close Day Primary Button */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleShop();
          }}
          className={`px-4 py-2 rounded-xl text-sm font-black kairo-btn flex items-center gap-1.5 text-white ${
            isShopOpen
              ? 'bg-rose-600 hover:bg-rose-500'
              : 'bg-emerald-600 hover:bg-emerald-500 animate-pulse'
          }`}
        >
          {isShopOpen ? (
            <>
              <Pause size={16} />
              <span>今日打烊結算</span>
            </>
          ) : (
            <>
              <Play size={16} fill="white" />
              <span>開店營業 (叮鈴～)</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
