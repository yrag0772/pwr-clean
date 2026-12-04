import React from 'react';
import {
  AgreementData,
  AssignedScheduleType,
  DOCUMENT_TITLE,
  FINAL_FOOTER_REMINDER,
  MACHINE_OPTIONS,
  ROTATE_REMINDER_TEXT,
  SCHEDULE_META,
  ScheduleType,
  groupSpacesBySchedule,
} from '../types/agreement';

interface DocumentSheetProps {
  data: AgreementData;
  compact?: boolean;
}

const PRIMARY_SCHEDULES: AssignedScheduleType[] = ['must', 'rotate', 'exclude'];

export const DocumentSheet: React.FC<DocumentSheetProps> = ({ data, compact = false }) => {
  const { basicInfo, floors, machines, customMachine, additionalNotes } = data;
  const grouped = groupSpacesBySchedule(floors);
  const allRows = floors.flatMap((floor) =>
    floor.spaces.map((space) => ({
      floorName: floor.name,
      space,
    }))
  );

  const floorNamesText =
    floors.length > 0 ? floors.map((f) => f.name).join('、') : '（尚未選擇樓層）';

  const summaryTypes: ScheduleType[] =
    grouped.unset.length > 0 ? [...PRIMARY_SCHEDULES, 'unset'] : PRIMARY_SCHEDULES;

  const padClass = compact ? 'p-5 sm:p-6 text-[13px]' : 'p-8 sm:p-10 text-[13.5px]';

  return (
    <div
      className={`bg-white text-[#181C1B] ${padClass} leading-relaxed`}
      style={{
        fontFamily:
          '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif',
      }}
    >
      {/* Document Header */}
      <div className="text-center pb-4 border-b-2 border-[#181C1B]">
        <h1 className="text-xl sm:text-2xl font-bold tracking-wide text-[#181C1B]">
          {DOCUMENT_TITLE}
        </h1>
        <p className="text-xs text-[#5C6562] mt-1 tabular-nums">
          評估日期：{basicInfo.assessmentDate || '____年____月____日'}
        </p>
      </div>

      {/* Basic Info Table (使用者姓名 & 評估者姓名) */}
      <div className="mt-4 border border-[#CFD5D3]">
        <div className="grid grid-cols-2 divide-x divide-[#CFD5D3]">
          <div className="px-3 py-2 flex items-baseline gap-2">
            <span className="text-xs font-semibold text-[#4B5552] shrink-0">使用者姓名</span>
            <span className="text-xs text-[#181C1B] flex-1 min-w-0 truncate">
              {basicInfo.clientName || '____________________'}
            </span>
          </div>
          <div className="px-3 py-2 flex items-baseline gap-2">
            <span className="text-xs font-semibold text-[#4B5552] shrink-0">評估者姓名</span>
            <span className="text-xs text-[#181C1B] flex-1 min-w-0 truncate">
              {basicInfo.evaluatorName || '____________________'}
            </span>
          </div>
        </div>
      </div>

      {/* Section 1: Floor Layout */}
      <div className="mt-5">
        <h2 className="text-sm font-bold text-[#181C1B] pb-1.5 border-b border-[#D6DBD9]">
          一、樓層格局
        </h2>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <div>
            <span className="font-semibold text-[#4B5552]">涵蓋樓層：</span>
            <span className="text-[#181C1B] font-medium">{floorNamesText}</span>
          </div>
          <span className="text-[#5C6562] tabular-nums">
            共 {floors.length} 層 · {allRows.length} 處空間
          </span>
        </div>
      </div>

      {/* Section 2: Floor-by-Floor Space Details Table */}
      <div className="mt-5">
        <h2 className="text-sm font-bold text-[#181C1B] pb-1.5 border-b border-[#D6DBD9]">
          二、各樓層空間與清潔說明
        </h2>

        {allRows.length === 0 ? (
          <p className="mt-2.5 text-xs text-[#7D8783] py-4 text-center border border-dashed border-[#D6DBD9]">
            尚未加入任何空間項目
          </p>
        ) : (
          <table className="w-full mt-2.5 border-collapse border border-[#CFD5D3] text-xs">
            <thead>
              <tr className="bg-[#F3F5F4] text-[#2B3230]">
                <th className="border border-[#CFD5D3] px-2.5 py-2 text-left font-semibold w-[14%]">
                  樓層
                </th>
                <th className="border border-[#CFD5D3] px-2.5 py-2 text-left font-semibold w-[22%]">
                  空間名稱
                </th>
                <th className="border border-[#CFD5D3] px-2.5 py-2 text-center font-semibold w-[18%]">
                  區域安排
                </th>
                <th className="border border-[#CFD5D3] px-2.5 py-2 text-left font-semibold w-[46%]">
                  處理說明
                </th>
              </tr>
            </thead>
            <tbody>
              {allRows.map(({ floorName, space }) => {
                const meta = SCHEDULE_META[space.schedule] ?? SCHEDULE_META.unset;
                return (
                  <tr key={space.id} className="align-top">
                    <td className="border border-[#CFD5D3] px-2.5 py-1.5 font-medium text-[#2B3230]">
                      {floorName}
                    </td>
                    <td className="border border-[#CFD5D3] px-2.5 py-1.5 text-[#181C1B]">
                      {space.name}
                    </td>
                    <td
                      className="border border-[#CFD5D3] px-2 py-1.5 text-center font-semibold"
                      style={{
                        backgroundColor: meta.hexBg,
                        color: meta.hexText,
                      }}
                    >
                      {meta.shortLabel}
                    </td>
                    <td className="border border-[#CFD5D3] px-2.5 py-1.5 text-[#3B4441]">
                      {space.note.trim() || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Section 3: Grouped Zone Arrangement Summary */}
      <div className="mt-5">
        <h2 className="text-sm font-bold text-[#181C1B] pb-1.5 border-b border-[#D6DBD9]">
          三、區域安排彙整
        </h2>

        <table className="w-full mt-2.5 border-collapse border border-[#CFD5D3] text-xs">
          <tbody>
            {summaryTypes.map((type) => {
              const meta = SCHEDULE_META[type];
              const items = grouped[type];
              return (
                <tr key={type} className="align-top">
                  <td
                    className="border border-[#CFD5D3] px-3 py-2.5 font-bold w-[24%]"
                    style={{
                      backgroundColor: meta.hexBg,
                      color: meta.hexText,
                    }}
                  >
                    <div>{meta.groupTitle}</div>
                    <div className="text-[11px] font-normal mt-0.5 tabular-nums opacity-85">
                      共 {items.length} 處
                    </div>
                  </td>
                  <td className="border border-[#CFD5D3] px-3 py-2.5 text-[#181C1B]">
                    {items.length === 0 ? (
                      <span className="text-[#8A9490]">無</span>
                    ) : (
                      <div className="space-y-1">
                        {items.map(({ floorName, space }) => (
                          <div key={space.id} className="leading-snug">
                            <span className="font-semibold">
                              {floorName} {space.name}
                            </span>
                            {space.note.trim() && (
                              <span className="text-[#525B58]">（{space.note.trim()}）</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Mandatory Zone Arrangement bottom reminder */}
        <div
          className="mt-2.5 px-3 py-2 border text-xs font-semibold"
          style={{
            backgroundColor: '#FDF8EE',
            borderColor: '#E6D5B8',
            color: '#7A460B',
          }}
        >
          提醒：{ROTATE_REMINDER_TEXT}
        </div>
      </div>

      {/* Section 4: Machine Assistance */}
      <div className="mt-5">
        <h2 className="text-sm font-bold text-[#181C1B] pb-1.5 border-b border-[#D6DBD9]">
          四、機器輔助
        </h2>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          {MACHINE_OPTIONS.map((opt) => {
            const checked = machines.includes(opt.id);
            return (
              <div key={opt.id} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-flex items-center justify-center w-4 h-4 border text-[11px] font-bold leading-none"
                  style={{
                    borderColor: checked ? '#1B4D3E' : '#9AA3A0',
                    backgroundColor: checked ? '#1B4D3E' : '#FFFFFF',
                    color: checked ? '#FFFFFF' : 'transparent',
                  }}
                >
                  ✓
                </span>
                <span className={checked ? 'font-semibold text-[#181C1B]' : 'text-[#5C6562]'}>
                  {opt.label}
                </span>
              </div>
            );
          })}
        </div>
        {customMachine.trim() && (
          <p className="mt-2 text-xs text-[#3B4441]">
            <span className="font-semibold text-[#4B5552]">其他設備說明：</span>
            {customMachine.trim()}
          </p>
        )}
      </div>

      {/* Section 5: Additional Notes (if present) */}
      {additionalNotes.trim() && (
        <div className="mt-5">
          <h2 className="text-sm font-bold text-[#181C1B] pb-1.5 border-b border-[#D6DBD9]">
            五、額外說明
          </h2>
          <p className="mt-2 text-xs text-[#2B3230] whitespace-pre-wrap leading-relaxed">
            {additionalNotes.trim()}
          </p>
        </div>
      )}

      {/* Mandatory Final Document Footer Notice */}
      <div className="mt-6 pt-3 border-t-2 border-[#181C1B]">
        <p className="text-xs font-bold text-[#181C1B] tracking-wide">
          {FINAL_FOOTER_REMINDER}
        </p>
      </div>
    </div>
  );
};
