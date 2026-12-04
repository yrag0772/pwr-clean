import React from 'react';
import { Check, ArrowLeft, ArrowRight, FileCheck2 } from 'lucide-react';
import {
  BasicInfo,
  FINAL_FOOTER_REMINDER,
  MACHINE_OPTIONS,
} from '../types/agreement';

interface EquipmentStepProps {
  machines: string[];
  customMachine: string;
  basicInfo: BasicInfo;
  additionalNotes: string;
  onToggleMachine: (machineId: string) => void;
  onChangeCustomMachine: (value: string) => void;
  onChangeBasicInfo: <K extends keyof BasicInfo>(field: K, value: BasicInfo[K]) => void;
  onChangeAdditionalNotes: (value: string) => void;
  onPrevStep: () => void;
  onNextStep: () => void;
}

export const EquipmentStep: React.FC<EquipmentStepProps> = ({
  machines,
  customMachine,
  basicInfo,
  additionalNotes,
  onToggleMachine,
  onChangeCustomMachine,
  onChangeBasicInfo,
  onChangeAdditionalNotes,
  onPrevStep,
  onNextStep,
}) => {
  return (
    <div className="space-y-6">
      {/* Machine Assistance Section */}
      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#181C1B]">機器輔助</h2>
            <p className="text-xs text-[#5C6562] mt-0.5">
              勾選服務時會搭配使用的清潔機器（可複選）
            </p>
          </div>
          <span className="text-xs text-[#5C6562] tabular-nums whitespace-nowrap shrink-0">
            已選 {machines.length} 項
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {MACHINE_OPTIONS.map((option) => {
            const checked = machines.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleMachine(option.id)}
                className={`min-h-[68px] p-4 rounded-xl border text-left transition-all duration-150 flex items-start gap-3 cursor-pointer active:scale-[0.99] ${
                  checked
                    ? 'bg-[#EEF5F2] border-[#1B4D3E]'
                    : 'bg-white border-[#E5E7EB] hover:border-[#BFC7C4] hover:bg-[#FAFBFB]'
                }`}
              >
                <span
                  className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    checked
                      ? 'bg-[#1B4D3E] border-[#1B4D3E] text-white'
                      : 'bg-white border-[#C4CCC9]'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-sm font-semibold ${
                      checked ? 'text-[#164033]' : 'text-[#181C1B]'
                    }`}
                  >
                    {option.label}
                  </span>
                  <span className="block text-xs text-[#5C6562] mt-0.5 leading-snug">
                    {option.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-1">
          <label
            htmlFor="custom-machine-input"
            className="block text-xs font-medium text-[#5C6562] mb-1.5"
          >
            其他機器輔助或使用備註（選填）
          </label>
          <input
            id="custom-machine-input"
            type="text"
            value={customMachine}
            onChange={(e) => onChangeCustomMachine(e.target.value)}
            placeholder="例：客戶自備 Dyson 吸塵器、蒸汽拖把、擺放於 1 樓儲藏室"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE0DE] bg-[#FAFBFB] text-sm text-[#181C1B] placeholder:text-[#8A9490] focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-colors"
          />
        </div>
      </section>

      {/* Optional Basic Info Section */}
      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#181C1B]">基本資料（選填）</h2>
          <p className="text-xs text-[#5C6562] mt-0.5">
            未填寫欄位將於文件保留手寫底線，方便現場補填
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label
              htmlFor="client-name"
              className="block text-xs font-medium text-[#5C6562] mb-1.5"
            >
              使用者姓名
            </label>
            <input
              id="client-name"
              type="text"
              value={basicInfo.clientName}
              onChange={(e) => onChangeBasicInfo('clientName', e.target.value)}
              placeholder="例：林小姐"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE0DE] bg-[#FAFBFB] text-sm text-[#181C1B] placeholder:text-[#8A9490] focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="assessment-date"
              className="block text-xs font-medium text-[#5C6562] mb-1.5"
            >
              評估日期
            </label>
            <input
              id="assessment-date"
              type="date"
              value={basicInfo.assessmentDate}
              onChange={(e) => onChangeBasicInfo('assessmentDate', e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE0DE] bg-[#FAFBFB] text-sm text-[#181C1B] tabular-nums focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="evaluator-name"
              className="block text-xs font-medium text-[#5C6562] mb-1.5"
            >
              評估者姓名
            </label>
            <input
              id="evaluator-name"
              type="text"
              value={basicInfo.evaluatorName}
              onChange={(e) => onChangeBasicInfo('evaluatorName', e.target.value)}
              placeholder="填寫評估者姓名"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE0DE] bg-[#FAFBFB] text-sm text-[#181C1B] placeholder:text-[#8A9490] focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="pt-1">
          <label
            htmlFor="additional-notes"
            className="block text-xs font-medium text-[#5C6562] mb-1.5"
          >
            其他額外說明（選填）
          </label>
          <textarea
            id="additional-notes"
            rows={3}
            value={additionalNotes}
            onChange={(e) => onChangeAdditionalNotes(e.target.value)}
            placeholder="例：家中有寵物需留意關門、實木地板請以微濕拖布清潔、垃圾放置處說明…"
            className="w-full p-3.5 rounded-xl border border-[#DCE0DE] bg-[#FAFBFB] text-sm text-[#181C1B] placeholder:text-[#8A9490] focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-colors resize-none"
          />
        </div>

        {/* Built-in final reminder preview */}
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9F8] px-4 py-3 flex items-start gap-2.5">
          <FileCheck2 className="w-4 h-4 text-[#1B4D3E] shrink-0 mt-0.5" />
          <div className="text-xs text-[#3B4441] leading-relaxed">
            <span className="font-medium text-[#181C1B]">文件頁尾將自動附帶提醒：</span>
            <p className="mt-0.5 text-[#525B58]">{FINAL_FOOTER_REMINDER}</p>
          </div>
        </div>
      </section>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrevStep}
          className="min-h-[48px] px-5 rounded-xl border border-[#DCE0DE] bg-white text-[#2B3230] text-sm font-medium hover:bg-[#F6F7F6] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>上一步</span>
        </button>

        <button
          type="button"
          onClick={onNextStep}
          className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-[#1B4D3E] text-white text-sm font-medium hover:bg-[#143B2F] transition-all active:scale-[0.99] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <span>預覽與匯出文件</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
