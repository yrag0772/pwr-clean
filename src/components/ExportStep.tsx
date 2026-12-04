import React from 'react';
import {
  FileText,
  FileDown,
  ArrowLeft,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { AgreementData } from '../types/agreement';
import { DocumentSheet } from './DocumentSheet';

interface ExportStepProps {
  data: AgreementData;
  isExportingWord: boolean;
  isExportingPdf: boolean;
  onExportWord: () => void;
  onExportPdf: () => void;
  onPrevStep: () => void;
  onRequestReset: () => void;
}

export const ExportStep: React.FC<ExportStepProps> = ({
  data,
  isExportingWord,
  isExportingPdf,
  onExportWord,
  onExportPdf,
  onPrevStep,
  onRequestReset,
}) => {
  const totalSpaces = data.floors.reduce((sum, f) => sum + f.spaces.length, 0);

  return (
    <div className="space-y-6">
      {/* Export Actions Card */}
      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <div>
            <h2 className="text-base font-semibold text-[#181C1B]">匯出「大坪數服務區域約定表」</h2>
            <p className="text-xs text-[#5C6562] mt-0.5">
              可自由選擇下載 Word 可編輯檔，或直接輸出 A4 格式 PDF 檔案
            </p>
          </div>
          <span className="text-xs text-[#5C6562] tabular-nums whitespace-nowrap shrink-0">
            {data.floors.length} 層 · {totalSpaces} 處空間 · {data.machines.length} 項機器
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onExportWord}
            disabled={isExportingWord || isExportingPdf}
            className="min-h-[54px] px-5 rounded-xl bg-[#1B4D3E] text-white text-sm font-semibold hover:bg-[#143B2F] disabled:opacity-60 transition-all active:scale-[0.99] flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
          >
            {isExportingWord ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
            <span>{isExportingWord ? '正在產生 Word 檔…' : '下載 Word 檔 (.docx)'}</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExportingWord || isExportingPdf}
            className="min-h-[54px] px-5 rounded-xl bg-[#181C1B] text-white text-sm font-semibold hover:bg-[#2F3634] disabled:opacity-60 transition-all active:scale-[0.99] flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
          >
            {isExportingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileDown className="w-4 h-4" />
            )}
            <span>{isExportingPdf ? '正在產生 PDF 檔…' : '下載 PDF 檔 (.pdf)'}</span>
          </button>
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-[#EFF1F0]">
          <button
            type="button"
            onClick={onRequestReset}
            className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-[#6B7470] hover:text-[#B42318] hover:bg-[#FEF3F2] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>清空並建立新表單</span>
          </button>
        </div>
      </section>

      {/* Mobile / Full Preview Sheet */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between px-1">
          <h3 className="text-sm font-semibold text-[#181C1B]">文件內容預覽</h3>
          <span className="text-xs text-[#6B7470]">實際匯出皆為標準 A4 排版</span>
        </div>

        <div className="rounded-2xl border border-[#DCE0DE] overflow-hidden bg-white shadow-xs">
          <DocumentSheet data={data} compact />
        </div>
      </section>

      {/* Back Button */}
      <div className="flex justify-start">
        <button
          type="button"
          onClick={onPrevStep}
          className="min-h-[48px] px-5 rounded-xl border border-[#DCE0DE] bg-white text-[#2B3230] text-sm font-medium hover:bg-[#F6F7F6] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回修改資料</span>
        </button>
      </div>
    </div>
  );
};
