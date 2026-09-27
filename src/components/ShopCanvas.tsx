import React from 'react';
import { GameState, ActiveCustomer } from '../types/game';
import { Sparkles, Utensils, Heart } from 'lucide-react';

interface ShopCanvasProps {
  gameState: GameState;
  onCustomerClick?: (customer: ActiveCustomer) => void;
}

export const ShopCanvas: React.FC<ShopCanvasProps> = ({ gameState, onCustomerClick }) => {
  const { isShopOpen, activeCustomers, gadgets, furniture } = gameState;
  const hasBigLight = gadgets['big_light']?.unlocked;
  const hasTakeCopter = gadgets['take_copter']?.unlocked;
  const hasCat = gadgets['beckoning_cat']?.unlocked;

  return (
    <div className="relative w-full h-[360px] md:h-[440px] rounded-2xl overflow-hidden border-4 border-amber-950 shadow-2xl bg-amber-100 select-none">
      {/* Background Japanese Shop Architecture */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#e8d5b5] via-[#dfc49a] to-[#cba372]">
        {/* Wall panels with traditional Shoji / Wood beams */}
        <div className="absolute top-0 inset-x-0 h-40 bg-[#f7eedd] border-b-4 border-[#5c3a21] flex justify-around px-4">
          <div className="w-16 h-28 border-x-2 border-b-2 border-amber-800/40 bg-white/70 shadow-inner" />
          <div className="w-20 h-28 border-x-2 border-b-2 border-amber-800/40 bg-white/70 shadow-inner relative">
            {/* Hanging Doraemon & Fujiko scroll */}
            <div className="absolute top-2 inset-x-2 bottom-4 bg-amber-50 border border-amber-300 flex flex-col items-center justify-center text-[10px] text-amber-900 font-bold leading-tight">
              <span>一期</span>
              <span>一會</span>
              <span className="text-xs mt-1">🥞</span>
            </div>
          </div>
          <div className="w-16 h-28 border-x-2 border-b-2 border-amber-800/40 bg-white/70 shadow-inner" />
          <div className="w-16 h-28 border-x-2 border-b-2 border-amber-800/40 bg-white/70 shadow-inner" />
        </div>

        {/* Noren Japanese Curtains at Entrance (Top Left) */}
        <div className="absolute top-0 left-6 z-20 flex gap-1">
          <div className="w-10 h-14 bg-blue-600 border-x-2 border-b-2 border-amber-950 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
            銅鑼
          </div>
          <div className="w-10 h-14 bg-red-600 border-x-2 border-b-2 border-amber-950 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
            燒屋
          </div>
          <div className="w-10 h-14 bg-amber-500 border-x-2 border-b-2 border-amber-950 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
            物語
          </div>
        </div>

        {/* Tatami & Wood Floor Grid */}
        <div className="absolute top-40 inset-x-0 bottom-0 bg-[#d8b584] border-t-2 border-amber-900/30">
          {/* Tatami mats texture lines */}
          <div className="w-full h-full opacity-30 grid grid-cols-6 grid-rows-4 pointer-events-none">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="border border-amber-900/40" />
            ))}
          </div>
        </div>
      </div>

      {/* Special Gadget Visuals on Canvas */}
      {hasTakeCopter && (
        <div className="absolute top-3 right-24 z-20 flex items-center gap-1 bg-amber-50/90 border border-amber-900 px-2 py-0.5 rounded-full text-xs font-bold text-amber-950 shadow animate-bounce">
          <span>🚁</span>
          <span>竹蜻蜓外送中</span>
        </div>
      )}

      {hasCat && (
        <div className="absolute top-32 left-4 z-20 animate-pulse text-2xl" title="招財貓招攬客人中！">
          🐱
        </div>
      )}

      {/* KITCHEN COUNTER (Top Right) */}
      <div className="absolute top-24 right-4 w-52 md:w-64 h-32 bg-[#8c522a] border-4 border-amber-950 rounded-xl shadow-xl z-10 p-2 flex flex-col justify-between">
        {/* Counter Top Griddle */}
        <div className="h-14 bg-[#4a2e18] rounded-lg border-2 border-amber-950 flex items-center justify-around px-2 relative overflow-hidden">
          {/* Dorayaki sizzling on copper plate */}
          <div className="relative group">
            <div className={`w-8 h-8 rounded-full bg-amber-600 border-2 border-amber-900 shadow-inner flex items-center justify-center text-xs ${isShopOpen ? 'animate-pulse' : ''}`}>
              🥞
            </div>
            {isShopOpen && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] text-amber-100 font-bold animate-ping">
                ♨️
              </div>
            )}
          </div>
          <div className="relative">
            <div className="w-7 h-7 rounded-full bg-amber-700 border-2 border-amber-900 flex items-center justify-center text-xs">
              🥞
            </div>
            {isShopOpen && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] text-amber-100 font-bold animate-ping delay-150">
                ♨️
              </div>
            )}
          </div>
          {hasBigLight && (
            <div className="w-10 h-10 rounded-full bg-amber-500 border-2 border-amber-900 flex items-center justify-center text-sm shadow animate-bounce" title="放大燈巨型銅鑼燒！">
              🥞✨
            </div>
          )}
        </div>

        {/* Doraemon & Kitchen signs */}
        <div className="flex items-center justify-between text-[11px] text-amber-100 font-bold bg-[#5c3a21] px-2 py-1 rounded border border-amber-950">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 border border-white" />
            <span>主廚 哆啦A夢</span>
          </div>
          <span className="text-amber-300">{isShopOpen ? '🔥 烘烤中' : '💤 休息'}</span>
        </div>
      </div>

      {/* DORAEMON SPRITE (Behind Kitchen Counter) */}
      <div className="absolute top-12 right-20 z-10 flex flex-col items-center">
        {/* Doraemon Chef Hat */}
        <div className="w-5 h-4 bg-white border border-slate-400 rounded-t-md mb-[-2px] z-10 flex items-center justify-center text-[7px] font-black text-red-600">
          鈴
        </div>
        {/* Head */}
        <div className="relative w-12 h-12 rounded-full bg-[#0284c7] border-2 border-amber-950 flex flex-col items-center justify-center shadow-md">
          {/* Eyes */}
          <div className="flex gap-0.5 mt-[-4px]">
            <div className="w-3.5 h-4 bg-white rounded-full border border-slate-700 flex items-center justify-center">
              <div className="w-1 h-1 bg-black rounded-full" />
            </div>
            <div className="w-3.5 h-4 bg-white rounded-full border border-slate-700 flex items-center justify-center">
              <div className="w-1 h-1 bg-black rounded-full" />
            </div>
          </div>
          {/* Red Nose */}
          <div className="w-2 h-2 rounded-full bg-red-600 border border-amber-950 mt-[-2px]" />
          {/* White muzzle & happy mouth */}
          <div className="w-8 h-4 bg-white rounded-b-full border-t border-slate-300 flex items-center justify-center text-[8px] font-bold text-red-600">
            {isShopOpen ? '3' : 'u'}
          </div>
          {/* Red collar & gold bell */}
          <div className="absolute -bottom-1 w-9 h-2 bg-red-600 rounded-full border border-amber-950 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-yellow-400 border border-amber-950" />
          </div>
        </div>
        {/* Doraemon Tool / Spatula */}
        {isShopOpen && (
          <div className="absolute -left-3 top-6 text-sm transform -rotate-45 animate-spin origin-bottom-right">
            🥄
          </div>
        )}
      </div>

      {/* CASHIER COUNTER WITH NOBITA (Middle-Left) */}
      <div className="absolute top-44 left-10 w-44 h-24 bg-[#8c522a] border-4 border-amber-950 rounded-xl shadow-xl z-10 p-2 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-amber-100 font-bold bg-[#5c3a21] px-2 py-1 rounded border border-amber-950">
          <span>結帳台</span>
          <span className="text-yellow-300 font-pixel">¥{gameState.money}</span>
        </div>
        {/* Register wooden drawer */}
        <div className="h-9 bg-[#ab6a3b] rounded border border-amber-950 flex items-center justify-center text-xs font-bold text-amber-950">
          🪙 點心金庫
        </div>
      </div>

      {/* NOBITA SPRITE (Behind Cashier) */}
      <div className="absolute top-32 left-24 z-10 flex flex-col items-center">
        {/* Nobita Head */}
        <div className="w-9 h-9 rounded-full bg-[#fde047] border-2 border-amber-950 flex flex-col items-center justify-center relative shadow">
          {/* Hair */}
          <div className="absolute top-0 inset-x-1 h-3 bg-black rounded-t-full" />
          {/* Glasses */}
          <div className="flex gap-0.5 mt-2 z-10">
            <div className="w-3 h-3 bg-white/90 rounded-full border-2 border-black flex items-center justify-center text-[7px] font-bold">
              •
            </div>
            <div className="w-3 h-3 bg-white/90 rounded-full border-2 border-black flex items-center justify-center text-[7px] font-bold">
              •
            </div>
          </div>
        </div>
        {/* Nobita Yellow Shirt */}
        <div className="w-8 h-6 bg-yellow-400 border-2 border-amber-950 rounded-t-sm flex items-center justify-center text-[7px] font-bold text-amber-950">
          大雄
        </div>
      </div>

      {/* DINING TABLES (Center & Bottom) */}
      {/* Table 1 */}
      <div className="absolute bottom-10 left-28 w-28 h-18 bg-[#6d3e1d] border-4 border-amber-950 rounded-2xl shadow-xl z-10 flex flex-col items-center justify-center p-1">
        <div className="w-full h-full bg-[#965b2f] rounded-xl border border-amber-950/60 flex items-center justify-around px-2">
          <span className="text-sm">🍵</span>
          <span className="text-xs bg-amber-100/90 text-amber-950 font-bold px-1 py-0.5 rounded border border-amber-900">
            1號席
          </span>
          <span className="text-sm">🥞</span>
        </div>
      </div>

      {/* Table 2 */}
      <div className="absolute bottom-10 right-28 w-28 h-18 bg-[#6d3e1d] border-4 border-amber-950 rounded-2xl shadow-xl z-10 flex flex-col items-center justify-center p-1">
        <div className="w-full h-full bg-[#965b2f] rounded-xl border border-amber-950/60 flex items-center justify-around px-2">
          <span className="text-sm">🍵</span>
          <span className="text-xs bg-amber-100/90 text-amber-950 font-bold px-1 py-0.5 rounded border border-amber-900">
            2號席
          </span>
          <span className="text-sm">🍡</span>
        </div>
      </div>

      {/* Upgraded Table 3 if tatami furniture level >= 2 */}
      {furniture['tatami_table']?.level > 1 && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 w-28 h-16 bg-[#6d3e1d] border-4 border-amber-950 rounded-2xl shadow-xl z-10 flex flex-col items-center justify-center p-1">
          <div className="w-full h-full bg-[#965b2f] rounded-xl border border-amber-950/60 flex items-center justify-around px-2">
            <span className="text-sm">🌸</span>
            <span className="text-xs bg-pink-100 text-amber-950 font-bold px-1 py-0.5 rounded border border-pink-900">
              貴賓席
            </span>
            <span className="text-sm">✨</span>
          </div>
        </div>
      )}

      {/* Glass Showcase Furniture if owned */}
      {furniture['glass_showcase']?.level > 0 && (
        <div className="absolute bottom-8 left-4 w-20 h-28 bg-amber-800 border-2 border-amber-950 rounded-lg shadow-lg z-10 flex flex-col justify-between p-1">
          <div className="text-[9px] text-amber-200 font-bold text-center border-b border-amber-700 pb-0.5">
            名物陳列
          </div>
          <div className="bg-sky-100/50 rounded h-16 border border-sky-400/50 flex flex-col items-center justify-around p-0.5">
            <span className="text-xs animate-pulse">🥞</span>
            <span className="text-xs">🍓</span>
          </div>
          <div className="text-[8px] text-center text-amber-300">保溫中</div>
        </div>
      )}

      {/* Bonsai Cherry Blossom if owned */}
      {furniture['sakura_bonsai']?.level > 0 && (
        <div className="absolute top-28 right-72 z-10 flex flex-col items-center animate-bounce duration-1000">
          <span className="text-2xl">🌸</span>
          <div className="w-5 h-4 bg-stone-700 border border-stone-900 rounded-b" />
        </div>
      )}

      {/* ACTIVE CUSTOMERS WALKING / EATING / QUEUEING */}
      {activeCustomers.map((customer) => {
        const isVip = customer.isVip;
        return (
          <div
            key={customer.id}
            onClick={() => onCustomerClick?.(customer)}
            className="absolute z-30 transition-all duration-500 ease-out cursor-pointer group flex flex-col items-center"
            style={{
              left: `${customer.x}%`,
              top: `${customer.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* Thought / Emotion Bubble */}
            {customer.bubbleEmoji && (
              <div className="mb-1 px-1.5 py-0.5 bg-white border-2 border-amber-950 rounded-full text-xs font-bold shadow-md flex items-center gap-1 animate-bounce">
                <span>{customer.bubbleEmoji}</span>
                {customer.orderRecipe && (
                  <span className="text-[10px] text-amber-900 font-semibold max-w-[80px] truncate">
                    {customer.orderRecipe.name}
                  </span>
                )}
              </div>
            )}

            {/* VIP Glow badge */}
            {isVip && (
              <div className="px-1 bg-yellow-400 border border-amber-950 text-[9px] font-black text-amber-950 rounded mb-0.5 shadow">
                VIP {customer.name}
              </div>
            )}

            {/* Character Sprite */}
            <div className="flex flex-col items-center">
              {/* Head */}
              <div
                className={`w-7 h-7 rounded-full border-2 border-amber-950 shadow flex items-center justify-center text-xs font-bold ${
                  customer.vipData ? customer.vipData.avatarBg : customer.skinColor
                }`}
              >
                {customer.vipData ? customer.vipData.avatarEmoji : '👤'}
              </div>
              {/* Body */}
              <div
                className={`w-5 h-4 rounded-b-md border-x-2 border-b-2 border-amber-950 ${customer.shirtColor}`}
              />
            </div>

            {/* Dialogue tooltip on hover */}
            {customer.dialogue && (
              <div className="absolute bottom-full mb-2 hidden group-hover:flex bg-amber-950 text-amber-100 text-[11px] p-2 rounded-lg border border-amber-400 shadow-xl whitespace-nowrap z-50">
                {customer.dialogue}
              </div>
            )}
          </div>
        );
      })}

      {/* Floating Status Bar / Day Phase Banner */}
      <div className="absolute bottom-2 right-3 z-20 flex items-center gap-2">
        <div className={`px-2.5 py-1 rounded-md text-xs font-bold border-2 border-amber-950 shadow flex items-center gap-1.5 ${
          isShopOpen ? 'bg-emerald-500 text-white animate-pulse' : 'bg-amber-800 text-amber-100'
        }`}>
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>{isShopOpen ? '營業中 · 叮鈴叮鈴' : '準備中 · 研發與進貨'}</span>
        </div>
      </div>
    </div>
  );
};
