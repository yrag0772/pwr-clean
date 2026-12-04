import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, Info } from 'lucide-react';
import {
  AssignedScheduleType,
  FloorEntry,
  ROTATE_REMINDER_TEXT,
  SCHEDULE_META,
  ScheduleType,
  groupSpacesBySchedule,
} from '../types/agreement';

interface ScheduleStepProps {
  floors: FloorEntry[];
  onChangeSchedule: (floorId: string, spaceId: string, schedule: ScheduleType) => void;
  onChangeNote: (floorId: string, spaceId: string, note: string) => void;
  onBatchFloorSchedule: (floorId: string, schedule: ScheduleType) => void;
  onPrevStep: () => void;
  onNextStep: () => void;
}

const ASSIGNABLE_SCHEDULES: AssignedScheduleType[] = ['must', 'rotate', 'exclude'];

export const ScheduleStep: React.FC<ScheduleStepProps> = ({
  floors,
  onChangeSchedule,
  onChangeNote,
  onBatchFloorSchedule,
  onPrevStep,
  onNextStep,
}) => {
  const [filterFloorId, setFilterFloorId] = useState<string>('all');

  const grouped = groupSpacesBySchedule(floors);
  const totalSpaces =
    grouped.must.length +
    grouped.rotate.length +
    grouped.exclude.length +
    grouped.unset.length;

  const visibleFloors =
    filterFloorId === 'all'
      ? floors.filter((f) => f.spaces.length > 0)
      : floors.filter((f) => f.id === filterFloorId && f.spaces.length > 0);

  const handleToggleOption = (
    floorId: string,
    spaceId: string,
    current: ScheduleType,
    target: AssignedScheduleType
  ) => {
    // Tapping an already selected option reverts it back to 'unset' (未選擇)
    onChangeSchedule(floorId, spaceId, current === target ? 'unset' : target);
  };

  if (totalSpaces === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center space-y-4">
        <div>
          <p className="text-base font-semibold text-[#181C1B]">尚未建立任何空間</p>
          <p className="text-sm text-[#5C6562] mt-1">
            請先回到「樓層格局」步驟，點選樓層並加入欲評估的空間。
          </p>
        </div>
        <button
          type="button"
          onClick={onPrevStep}
          className="min-h-[44px] px-5 rounded-xl bg-[#1B4D3E] text-white text-sm font-medium hover:bg-[#143B2F] transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>前往選擇樓層與空間</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header, Live Counts & Floor Filter */}
      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#181C1B]">區域安排與清潔說明</h2>
              <p className="text-xs text-[#5C6562] mt-0.5">
                為每個空間點選「每次必做」「輪做」或「不做」（再次點選可取消回未選擇）
              </p>
            </div>
          </div>

          {/* Live counts row with red 未選(n) */}
          <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
            <span className="font-medium text-[#164033]">
              必做({grouped.must.length})
            </span>
            <span className="text-[#C7CECB]" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-[#824B0D]">
              輪做({grouped.rotate.length})
            </span>
            <span className="text-[#C7CECB]" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-[#4B5552]">
              不做({grouped.exclude.length})
            </span>
            <span className="text-[#C7CECB]" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-[#DC2626]">
              未選({grouped.unset.length})
            </span>
          </div>
        </div>

        {/* Floor Filter Tabs (if multiple floors have spaces) */}
        {floors.filter((f) => f.spaces.length > 0).length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 pt-1 border-t border-[#EFF1F0]">
            <button
              type="button"
              onClick={() => setFilterFloorId('all')}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                filterFloorId === 'all'
                  ? 'bg-[#181C1B] text-white border-[#181C1B]'
                  : 'bg-[#F6F7F6] text-[#3B4441] border-transparent hover:border-[#D7DCDA]'
              }`}
            >
              全部樓層 ({totalSpaces})
            </button>
            {floors
              .filter((f) => f.spaces.length > 0)
              .map((floor) => (
                <button
                  key={floor.id}
                  type="button"
                  onClick={() => setFilterFloorId(floor.id)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    filterFloorId === floor.id
                      ? 'bg-[#181C1B] text-white border-[#181C1B]'
                      : 'bg-[#F6F7F6] text-[#3B4441] border-transparent hover:border-[#D7DCDA]'
                  }`}
                >
                  {floor.name} ({floor.spaces.length})
                </button>
              ))}
          </div>
        )}
      </section>

      {/* Visually Distinct Per-Floor Cards */}
      <div className="space-y-5">
        {visibleFloors.map((floor) => {
          const floorUnsetCount = floor.spaces.filter(
            (s) => s.schedule === 'unset'
          ).length;

          return (
            <section
              key={floor.id}
              className="bg-white rounded-2xl border border-[#D8DFDC] overflow-hidden"
            >
              {/* Prominent Floor Header Band */}
              <div className="bg-[#181C1B] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <h3 className="text-lg font-bold tracking-wide">{floor.name}</h3>
                  <span className="text-xs text-white/75 tabular-nums">
                    共 {floor.spaces.length} 個空間
                  </span>
                  {floorUnsetCount > 0 && (
                    <span className="text-xs font-semibold text-[#FCA5A5] tabular-nums">
                      · 未選 {floorUnsetCount}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {ASSIGNABLE_SCHEDULES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => onBatchFloorSchedule(floor.id, type)}
                      className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-medium text-white/85 hover:bg-white/15 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      全{SCHEDULE_META[type].shortLabel}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onBatchFloorSchedule(floor.id, 'unset')}
                    className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-medium text-white/65 hover:bg-white/15 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    重設
                  </button>
                </div>
              </div>

              {/* Space Rows */}
              <div className="px-5 py-2 divide-y divide-[#EFF1F0]">
                {floor.spaces.map((space) => {
                  const isUnset = space.schedule === 'unset';
                  return (
                    <div key={space.id} className="py-4 space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="text-sm font-semibold text-[#181C1B] truncate">
                            {space.name}
                          </span>
                          <span className="text-xs text-[#8A9490] shrink-0">
                            {space.category === 'public'
                              ? '公共區域'
                              : space.category === 'private'
                              ? '私領域'
                              : '其他空間'}
                          </span>
                          {isUnset && (
                            <span className="text-xs font-semibold text-[#DC2626] shrink-0">
                              · 未選擇
                            </span>
                          )}
                        </div>

                        {/* 3-way toggleable segmented schedule selector */}
                        <div
                          role="group"
                          aria-label={`${floor.name} ${space.name} 區域安排`}
                          className="grid grid-cols-3 gap-1 p-1 bg-[#F2F4F3] rounded-xl sm:w-[248px] shrink-0"
                        >
                          {ASSIGNABLE_SCHEDULES.map((type) => {
                            const meta = SCHEDULE_META[type];
                            const isSelected = space.schedule === type;
                            return (
                              <button
                                key={type}
                                type="button"
                                onClick={() =>
                                  handleToggleOption(floor.id, space.id, space.schedule, type)
                                }
                                aria-pressed={isSelected}
                                className={`min-h-[40px] px-2 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                                  isSelected
                                    ? meta.activeClass
                                    : 'text-[#525B58] hover:text-[#181C1B] hover:bg-white/80'
                                }`}
                              >
                                {meta.shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Note input */}
                      <div>
                        <input
                          type="text"
                          value={space.note}
                          onChange={(e) => onChangeNote(floor.id, space.id, e.target.value)}
                          placeholder={`補充「${space.name}」處理方式或注意事項（選填）`}
                          aria-label={`${floor.name} ${space.name} 說明`}
                          className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5E7EB] bg-[#FAFBFB] text-sm text-[#181C1B] placeholder:text-[#96A09C] focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-colors"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Grouped Results Summary */}
      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-[#181C1B]">區域分類整理結果</h2>
          <div className="text-xs tabular-nums flex items-center gap-2">
            <span className="text-[#5C6562]">共 {totalSpaces} 處</span>
            {grouped.unset.length > 0 && (
              <>
                <span className="text-[#C7CECB]" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold text-[#DC2626]">
                  未選({grouped.unset.length})
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {ASSIGNABLE_SCHEDULES.map((type) => {
            const meta = SCHEDULE_META[type];
            const items = grouped[type];
            return (
              <div
                key={type}
                className={`rounded-xl border ${meta.borderColor} ${meta.surfaceBg} p-4 space-y-2.5`}
              >
                <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-black/5">
                  <h3 className={`text-sm font-semibold ${meta.textColor}`}>
                    {meta.groupTitle}
                  </h3>
                  <span className={`text-xs font-medium tabular-nums ${meta.textColor}`}>
                    {items.length} 項
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="text-xs text-[#7D8783] py-1">目前無安排空間</p>
                ) : (
                  <ul className="space-y-1.5">
                    {items.map(({ floorName, space }) => (
                      <li key={space.id} className="text-xs text-[#1F2523] leading-relaxed">
                        <span className="font-medium">
                          {floorName} {space.name}
                        </span>
                        {space.note.trim() && (
                          <span className="text-[#5C6562]"> — {space.note.trim()}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {grouped.unset.length > 0 && (
          <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#DC2626]">
                尚未選擇安排的空間（{grouped.unset.length} 項）
              </span>
            </div>
            <p className="text-xs text-[#991B1B] leading-relaxed">
              {grouped.unset.map(({ floorName, space }) => `${floorName} ${space.name}`).join('、')}
            </p>
          </div>
        )}

        {/* Mandatory bottom reminder for Zone Arrangement section */}
        <div className="rounded-xl border border-[#E6D5B8] bg-[#FDF8EE] px-4 py-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
          <p className="text-sm font-medium text-[#7A460B] leading-relaxed">
            {ROTATE_REMINDER_TEXT}
          </p>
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
          <span>下一步：機器輔助與資料</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
