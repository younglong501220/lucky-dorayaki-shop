import React from 'react';
import { DayReport } from '../types/game';
import { X, TrendingUp, Users, Award, DollarSign, ArrowRight } from 'lucide-react';
import { sound } from '../utils/audio';

interface DaySummaryModalProps {
  report: DayReport;
  onNextDay: () => void;
}

export const DaySummaryModal: React.FC<DaySummaryModalProps> = ({ report, onNextDay }) => {
  const netProfit = report.totalIncome - report.totalExpenses;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-[#fef9f0] border-4 border-amber-950 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Newspaper Style Header */}
        <div className="bg-[#e8d5b5] p-4 border-b-4 border-amber-950 text-center relative">
          <div className="text-[10px] text-amber-900 font-bold tracking-widest uppercase">
            — 每日空地時報 · 點心商業專刊 —
          </div>
          <h2 className="text-xl md:text-2xl font-black text-amber-950 mt-0.5 tracking-tight">
            第 {report.day} 天 營業收支結算報告
          </h2>
          <div className="text-xs text-amber-800 mt-1">
            哆啦A夢的銅鑼燒店 · 今日打烊大吉！
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Main Financial Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-amber-100/60 p-3 rounded-xl border-2 border-amber-900/40 text-center">
              <span className="text-[11px] text-amber-800 font-bold">今日總營業額</span>
              <div className="text-lg md:text-xl font-black text-emerald-800 font-pixel mt-0.5">
                +¥{report.totalIncome.toLocaleString()}
              </div>
            </div>

            <div className="bg-amber-100/60 p-3 rounded-xl border-2 border-amber-900/40 text-center">
              <span className="text-[11px] text-amber-800 font-bold">今日純利潤</span>
              <div className={`text-lg md:text-xl font-black font-pixel mt-0.5 ${
                netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}>
                {netProfit >= 0 ? `+¥${netProfit.toLocaleString()}` : `-¥${Math.abs(netProfit).toLocaleString()}`}
              </div>
            </div>
          </div>

          {/* Details Row */}
          <div className="bg-white p-3.5 rounded-xl border-2 border-amber-950/30 space-y-2 text-xs text-amber-950">
            <div className="flex items-center justify-between">
              <span className="text-amber-800 flex items-center gap-1">
                <Users size={14} /> 接待顧客總數：
              </span>
              <span className="font-bold">{report.customersServed} 人</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-amber-800 flex items-center gap-1">
                <Award size={14} /> 今日人氣最旺甜點：
              </span>
              <span className="font-bold text-amber-900">{report.topSellingDish || '經典紅豆銅鑼燒'}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-amber-800 flex items-center gap-1">
                <TrendingUp size={14} /> 今日人氣值提升：
              </span>
              <span className="font-bold text-yellow-600">+{report.reputationGained} ⭐</span>
            </div>

            {report.vipsVisited.length > 0 && (
              <div className="pt-2 border-t border-amber-200">
                <span className="text-amber-800 font-bold block mb-1">
                  🌟 今日光臨的特別貴賓：
                </span>
                <div className="flex flex-wrap gap-1">
                  {report.vipsVisited.map((vipName, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-yellow-100 border border-yellow-400 text-yellow-900 text-[10px] font-bold rounded-md"
                    >
                      {vipName}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Next Day Button */}
          <div className="pt-2">
            <button
              onClick={() => {
                sound.playCookSuccess();
                onNextDay();
              }}
              className="w-full py-3 bg-amber-800 hover:bg-amber-700 text-white font-black text-sm rounded-xl kairo-btn flex items-center justify-center gap-2 shadow-lg"
            >
              <span>迎接第 {report.day + 1} 天 (準備進貨與開店)</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
