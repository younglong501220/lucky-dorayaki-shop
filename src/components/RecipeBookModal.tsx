import React, { useState } from 'react';
import { GameState, Recipe, CharacterVIP } from '../types/game';
import { X, BookOpen, Users, HelpCircle, Award, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

interface RecipeBookModalProps {
  gameState: GameState;
  onClose: () => void;
}

export const RecipeBookModal: React.FC<RecipeBookModalProps> = ({ gameState, onClose }) => {
  const [activeTab, setActiveTab] = useState<'recipes' | 'vips' | 'guide'>('recipes');
  const { menu, vips } = gameState;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-[#fef9f0] border-4 border-amber-950 rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-amber-900 text-amber-50 px-4 py-3 border-b-4 border-amber-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📖</span>
            <div>
              <h2 className="text-base md:text-lg font-black tracking-wide">
                點心大圖鑑與藤子·F·不二雄夥伴名冊
              </h2>
              <p className="text-xs text-amber-200">
                收錄研發甜點秘方、經典常客到訪足跡與老鋪經營心得。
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

        {/* Tab Navigation */}
        <div className="flex border-b-2 border-amber-900/30 bg-amber-100/80 px-4 pt-2 gap-2 text-xs font-bold">
          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('recipes');
            }}
            className={`px-3 py-2 rounded-t-lg border-t-2 border-x-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'recipes'
                ? 'bg-[#fef9f0] border-amber-950 text-amber-950 shadow-sm'
                : 'border-transparent text-amber-800 hover:text-amber-950'
            }`}
          >
            <BookOpen size={14} />
            <span>點心圖鑑 ({menu.length})</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('vips');
            }}
            className={`px-3 py-2 rounded-t-lg border-t-2 border-x-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'vips'
                ? 'bg-[#fef9f0] border-amber-950 text-amber-950 shadow-sm'
                : 'border-transparent text-amber-800 hover:text-amber-950'
            }`}
          >
            <Users size={14} />
            <span>藤子夥伴名冊 ({Object.values(vips).filter(v => v.visitCount > 0).length}/{Object.keys(vips).length})</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('guide');
            }}
            className={`px-3 py-2 rounded-t-lg border-t-2 border-x-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'guide'
                ? 'bg-[#fef9f0] border-amber-950 text-amber-950 shadow-sm'
                : 'border-transparent text-amber-800 hover:text-amber-950'
            }`}
          >
            <HelpCircle size={14} />
            <span>經營小指南</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-4 overflow-y-auto space-y-3">
          {/* TAB 1: RECIPES */}
          {activeTab === 'recipes' && (
            <div className="space-y-3">
              <div className="text-xs text-amber-900 bg-amber-100/60 p-2.5 rounded-xl border border-amber-300">
                💡
                研發不同風味的銅鑼燒（傳統、茶香、水果、秋味），可以滿足各角色不同的口味偏好，吸引更多常客！
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {menu.map((recipe: Recipe) => (
                  <div
                    key={recipe.id}
                    className="bg-white p-3 rounded-xl border-2 border-amber-950/40 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-3xl">{recipe.icon}</span>
                          <div>
                            <div className="text-sm font-black text-amber-950">
                              {recipe.name}
                            </div>
                            <div className="text-[10px] text-amber-700">
                              第 {recipe.discoveredDay} 天研發 · {recipe.flavor}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-pixel font-bold text-amber-900 text-sm">
                            ¥{recipe.price}
                          </div>
                          <div className="text-[10px] text-emerald-700">
                            利潤 ¥{recipe.price - recipe.cost}
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] text-amber-900 mt-2 line-clamp-2">
                        {recipe.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-amber-900/10 flex items-center justify-between text-[11px] text-amber-950">
                      <span>人氣吸引力：⭐ {recipe.appeal}</span>
                      <span className="font-bold text-amber-800">
                        累計銷售：{recipe.soldCount} 份
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: VIPS */}
          {activeTab === 'vips' && (
            <div className="space-y-3">
              <div className="text-xs text-amber-900 bg-amber-100/60 p-2.5 rounded-xl border border-amber-300">
                ✨
                藤子·F·不二雄筆下的經典角色在營業期間會光臨小店！只要常客享用到心儀風味，便會留下高評價與專屬留言。
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.values(vips).map((vip: CharacterVIP) => {
                  const hasVisited = vip.visitCount > 0;
                  return (
                    <div
                      key={vip.id}
                      className={`p-3 rounded-xl border-2 flex flex-col justify-between transition-all ${
                        hasVisited
                          ? 'bg-white border-amber-950/40 shadow-xs'
                          : 'bg-stone-100 border-stone-300 opacity-60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-10 h-10 rounded-full border-2 border-amber-950 flex items-center justify-center text-xl shadow-inner ${vip.avatarBg}`}
                          >
                            {hasVisited ? vip.avatarEmoji : '❓'}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs md:text-sm font-black text-amber-950">
                                {hasVisited ? vip.name : '神秘常客'}
                              </span>
                              <span className="text-[10px] bg-amber-100 text-amber-900 px-1 rounded border border-amber-300">
                                {vip.series}
                              </span>
                            </div>
                            <div className="text-[10px] text-amber-700">
                              {hasVisited ? vip.title : '尚待解鎖'}
                            </div>
                          </div>
                        </div>

                        {hasVisited ? (
                          <>
                            <div className="mt-2 text-[11px] text-amber-900 italic bg-amber-50 p-2 rounded-lg border border-amber-200">
                              {vip.dialogue}
                            </div>
                            <div className="mt-2 text-[10px] text-emerald-800 font-bold">
                              🎁 角色效果：{vip.rewardText}
                            </div>
                          </>
                        ) : (
                          <div className="mt-2 text-[11px] text-stone-500 italic">
                            偏好風味：【{vip.favoriteFlavor}】· 提升人氣或擺放櫻花盆景將更容易遇見！
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-2 border-t border-amber-900/10 flex items-center justify-between text-[11px] text-amber-950">
                        <span>偏愛：{vip.favoriteFlavor}</span>
                        <span className="font-bold">
                          到訪紀錄：{vip.visitCount} 次
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: GAMEPLAY GUIDE */}
          {activeTab === 'guide' && (
            <div className="space-y-4 text-xs text-amber-950 leading-relaxed bg-white p-4 rounded-xl border-2 border-amber-950/30">
              <div>
                <h4 className="font-black text-sm text-amber-900 flex items-center gap-1.5 mb-1">
                  <span>🥞</span> 開羅經營核心循環：
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-amber-900">
                  <li><strong>採購食材</strong>：前往小鎮批發行採購麵粉、十勝紅豆、新鮮草莓等基底材料。</li>
                  <li><strong>研發新品</strong>：在研發室將餅皮與餡料巧妙組合，研發更多高價值的招牌銅鑼燒。</li>
                  <li><strong>四次元道具</strong>：解鎖放大燈讓甜點價格+30%，任意門直達京都茶莊與22世紀採集珍稀食材。</li>
                  <li><strong>裝潢擴建</strong>：增設榻榻米茶席讓更多客人內用，純銅煎烤台提升烘烤速度。</li>
                  <li><strong>開店營業</strong>：點擊「開店營業」，迎接空地小夥伴與藤子傳奇貴賓，累積每日營業額與店鋪人氣！</li>
                </ol>
              </div>

              <div className="pt-2 border-t border-amber-200">
                <h4 className="font-black text-sm text-amber-900 flex items-center gap-1.5 mb-1">
                  <span>💡</span> 提升利潤與名店技巧：
                </h4>
                <p className="text-amber-800">
                  胖虎喜歡份量大且豪華秋味（如栗子）的甜點；靜香喜愛草莓與地瓜；可羅與小夫喜愛濃茶抹茶；小超人帕門最愛傳統純樸紅豆餡！
                  根據客人口味上架多元菜單，才能成為名揚22世紀的銅鑼燒老鋪！
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
