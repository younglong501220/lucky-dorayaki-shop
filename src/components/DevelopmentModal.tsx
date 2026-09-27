import React, { useState } from 'react';
import { GameState, Ingredient, Recipe, FlavorType } from '../types/game';
import { INITIAL_INGREDIENTS } from '../data/gameData';
import { X, Sparkles, ChefHat, Check, Flame, ArrowRight } from 'lucide-react';
import { sound } from '../utils/audio';

interface DevelopmentModalProps {
  gameState: GameState;
  onClose: () => void;
  onAddRecipe: (recipe: Recipe) => void;
}

export const DevelopmentModal: React.FC<DevelopmentModalProps> = ({
  gameState,
  onClose,
  onAddRecipe,
}) => {
  const { inventory, menu, gadgets, reputation } = gameState;
  const [selectedBase, setSelectedBase] = useState<string>('flour');
  const [selectedFilling, setSelectedFilling] = useState<string>('red_bean');
  const [selectedTopping, setSelectedTopping] = useState<string>('honey');
  const [customName, setCustomName] = useState<string>('');
  const [isCooking, setIsCooking] = useState<boolean>(false);
  const [cookSuccessRecipe, setCookSuccessRecipe] = useState<Recipe | null>(null);

  // Group available ingredients
  const allIngredients = Object.values(INITIAL_INGREDIENTS);
  const baseList = allIngredients.filter(i => i.category === 'base');
  const fillingList = allIngredients.filter(i => i.category === 'filling');
  const toppingList = allIngredients.filter(i => i.category === 'topping');

  const baseItem = INITIAL_INGREDIENTS[selectedBase];
  const fillingItem = INITIAL_INGREDIENTS[selectedFilling];
  const toppingItem = selectedTopping ? INITIAL_INGREDIENTS[selectedTopping] : null;

  // Stock check
  const baseStock = inventory[selectedBase] || 0;
  const fillingStock = inventory[selectedFilling] || 0;
  const toppingStock = selectedTopping ? (inventory[selectedTopping] || 0) : 1;
  const canCraft = baseStock >= 1 && fillingStock >= 1 && (selectedTopping ? toppingStock >= 1 : true);

  // Calculate estimated price & appeal
  const totalCost = (baseItem?.cost || 15) + (fillingItem?.cost || 20) + (toppingItem?.cost || 0);
  const qualityScore = (baseItem?.quality || 1) + (fillingItem?.quality || 1) * 2 + (toppingItem?.quality || 0);
  const baseAppeal = Math.min(99, 45 + qualityScore * 6);
  
  // Price calculation
  const hasBigLight = gadgets['big_light']?.unlocked;
  const rawPrice = Math.round(totalCost * 2.2 + qualityScore * 12);
  const finalPrice = hasBigLight ? Math.round(rawPrice * 1.3) : rawPrice;

  // Flavor determine
  let finalFlavor: FlavorType = fillingItem ? fillingItem.flavor : '傳統';
  if (baseItem?.flavor === '濃郁茶香' || fillingItem?.flavor === '濃郁茶香') {
    finalFlavor = '濃郁茶香';
  }

  const handleStartCook = () => {
    if (!canCraft || isCooking) return;
    setIsCooking(true);
    sound.playClick();

    setTimeout(() => {
      sound.playCookSuccess();
      setIsCooking(false);

      const generatedName =
        customName.trim() ||
        `${toppingItem ? toppingItem.name.slice(0, 2) : ''}${fillingItem.name.replace(/餡|泥/, '')}銅鑼燒`;

      const newRecipe: Recipe = {
        id: `recipe_${Date.now()}`,
        name: generatedName,
        baseIngredient: selectedBase,
        fillingIngredient: selectedFilling,
        toppingIngredient: selectedTopping || undefined,
        cost: totalCost,
        price: finalPrice,
        flavor: finalFlavor,
        appeal: baseAppeal,
        soldCount: 0,
        discoveredDay: gameState.day,
        description: `由主廚哆啦A夢精心研發！揉合${baseItem.name}與${fillingItem.name}，散發誘人香氣。`,
        icon: fillingItem.flavor === '濃郁茶香' ? '🍵' : fillingItem.flavor === '水果清新' ? '🍓' : '🥞',
      };

      setCookSuccessRecipe(newRecipe);
      onAddRecipe(newRecipe);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-[#fef9f0] border-4 border-amber-950 rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="bg-amber-800 text-amber-50 px-4 py-3 border-b-4 border-amber-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍳</span>
            <div>
              <h2 className="text-base md:text-lg font-black tracking-wide">
                點心研發室 · 哆啦A夢與大雄的秘密廚房
              </h2>
              <p className="text-xs text-amber-200">
                挑選優質餅皮、核心餡料與點綴，研發獨家開羅風味銅鑼燒！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded-lg bg-amber-900 hover:bg-amber-950 border border-amber-950 text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 overflow-y-auto space-y-4">
          {cookSuccessRecipe ? (
            /* Success Reveal Screen */
            <div className="text-center py-6 space-y-4 bg-amber-100/70 border-3 border-amber-900 rounded-xl p-4">
              <div className="text-5xl animate-bounce">✨🥞✨</div>
              <div>
                <span className="text-xs font-bold text-amber-700 bg-amber-200 px-2 py-0.5 rounded border border-amber-400">
                  新甜點研發成功！
                </span>
                <h3 className="text-2xl font-black text-amber-950 mt-1">
                  【{cookSuccessRecipe.name}】
                </h3>
                <p className="text-xs text-amber-800 mt-1 max-w-md mx-auto">
                  {cookSuccessRecipe.description}
                </p>
              </div>

              <div className="flex justify-center gap-4 text-xs font-bold">
                <div className="bg-white px-3 py-1.5 rounded-lg border border-amber-900">
                  <span>定價：</span>
                  <span className="text-amber-600 font-pixel text-sm">¥{cookSuccessRecipe.price}</span>
                </div>
                <div className="bg-white px-3 py-1.5 rounded-lg border border-amber-900">
                  <span>風味：</span>
                  <span className="text-emerald-700">{cookSuccessRecipe.flavor}</span>
                </div>
                <div className="bg-white px-3 py-1.5 rounded-lg border border-amber-900">
                  <span>吸引力：</span>
                  <span className="text-yellow-600">⭐ {cookSuccessRecipe.appeal}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    sound.playClick();
                    setCookSuccessRecipe(null);
                    setCustomName('');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-600 text-white font-bold kairo-btn"
                >
                  繼續研發下一款甜點
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Step 1: Base Dough Selection */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-black text-amber-950 flex items-center gap-1">
                    <span>1️⃣</span> 選擇餅皮麵糊 (基底)
                  </span>
                  <span className="text-[11px] text-amber-700">當前庫存</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {baseList.map((item) => {
                    const stock = inventory[item.id] || 0;
                    const isSelected = selectedBase === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedBase(item.id);
                        }}
                        className={`p-2 rounded-xl text-left border-2 transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-amber-200 border-amber-950 shadow-md ring-2 ring-amber-600'
                            : 'bg-white border-amber-900/40 hover:bg-amber-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{item.icon}</span>
                          <span className={`text-[10px] font-bold px-1 rounded ${
                            stock > 0 ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-700'
                          }`}>
                            存量: {stock}
                          </span>
                        </div>
                        <div className="mt-1">
                          <div className="text-xs font-bold text-amber-950 truncate">{item.name}</div>
                          <div className="text-[10px] text-amber-700">品質 ★{item.quality}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Main Filling Selection */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-black text-amber-950 flex items-center gap-1">
                    <span>2️⃣</span> 選擇核心餡料 (靈魂風味)
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {fillingList.map((item) => {
                    const stock = inventory[item.id] || 0;
                    const isSelected = selectedFilling === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedFilling(item.id);
                        }}
                        className={`p-2 rounded-xl text-left border-2 transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-amber-200 border-amber-950 shadow-md ring-2 ring-amber-600'
                            : 'bg-white border-amber-900/40 hover:bg-amber-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{item.icon}</span>
                          <span className={`text-[10px] font-bold px-1 rounded ${
                            stock > 0 ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-700'
                          }`}>
                            存量: {stock}
                          </span>
                        </div>
                        <div className="mt-1">
                          <div className="text-xs font-bold text-amber-950 truncate">{item.name}</div>
                          <div className="text-[10px] text-amber-700">{item.flavor} · ★{item.quality}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Topping Selection */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-black text-amber-950 flex items-center gap-1">
                    <span>3️⃣</span> 特選點綴或秘密加料 (可選)
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {toppingList.map((item) => {
                    const stock = inventory[item.id] || 0;
                    const isSelected = selectedTopping === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedTopping(isSelected ? '' : item.id);
                        }}
                        className={`p-2 rounded-xl text-left border-2 transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-amber-200 border-amber-950 shadow-md ring-2 ring-amber-600'
                            : 'bg-white border-amber-900/40 hover:bg-amber-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{item.icon}</span>
                          <span className={`text-[10px] font-bold px-1 rounded ${
                            stock > 0 ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-700'
                          }`}>
                            存量: {stock}
                          </span>
                        </div>
                        <div className="mt-1">
                          <div className="text-xs font-bold text-amber-950 truncate">{item.name}</div>
                          <div className="text-[10px] text-amber-700">★{item.quality} 加成</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Naming & Estimated Properties */}
              <div className="bg-amber-100/60 p-3 rounded-xl border-2 border-amber-900/60 space-y-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <label className="text-xs font-bold text-amber-950">
                    為新作品命名（留空將自動命名）：
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="例：極上滿福抹茶銅鑼燒"
                    maxLength={16}
                    className="w-full sm:w-64 px-2.5 py-1 text-xs bg-white border border-amber-950 rounded-lg text-amber-950 focus:outline-hidden focus:ring-2 focus:ring-amber-600"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-900/20 text-xs text-amber-950">
                  <div>
                    <span>預估成本：</span>
                    <span className="font-bold text-rose-700">¥{totalCost}</span>
                  </div>
                  <div>
                    <span>預估售價：</span>
                    <span className="font-bold text-emerald-800 font-pixel">¥{finalPrice}</span>
                    {hasBigLight && <span className="text-[10px] text-amber-600 ml-1">(放大燈+30%)</span>}
                  </div>
                  <div>
                    <span>人氣期待度：</span>
                    <span className="font-bold text-amber-600">⭐ {baseAppeal}</span>
                  </div>
                </div>
              </div>

              {/* Cook Action Button */}
              <div className="pt-1">
                <button
                  type="button"
                  disabled={!canCraft || isCooking}
                  onClick={handleStartCook}
                  className={`w-full py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 kairo-btn text-white ${
                    canCraft && !isCooking
                      ? 'bg-amber-700 hover:bg-amber-600 cursor-pointer shadow-lg'
                      : 'bg-stone-400 cursor-not-allowed opacity-75'
                  }`}
                >
                  {isCooking ? (
                    <>
                      <Flame className="animate-spin" size={18} />
                      <span>哆啦A夢正在烙烤銅鑼燒中... 滋滋滋！</span>
                    </>
                  ) : !canCraft ? (
                    <span>❌ 所選食材庫存不足，請先去食材行採購</span>
                  ) : (
                    <>
                      <ChefHat size={18} />
                      <span>開始研發試作 (消耗各1份食材)</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}

          {/* Current Menu List Section */}
          <div className="pt-2 border-t-2 border-amber-950/20">
            <h4 className="text-xs font-black text-amber-950 mb-2">
              📜 本店當前在售菜單 ({menu.length} 款)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {menu.map((dish) => (
                <div
                  key={dish.id}
                  className="bg-white p-2 rounded-xl border border-amber-950/40 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{dish.icon}</span>
                    <div>
                      <div className="font-bold text-amber-950">{dish.name}</div>
                      <div className="text-[10px] text-amber-700">
                        {dish.flavor} · 累計售出 {dish.soldCount} 份
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-pixel font-bold text-amber-900 text-sm">
                      ¥{dish.price}
                    </div>
                    <div className="text-[10px] text-amber-600">成本 ¥{dish.cost}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
