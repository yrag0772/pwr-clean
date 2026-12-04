import React, { useState } from 'react';
import { Check, Plus, Trash2, Copy, ArrowRight, Sparkles } from 'lucide-react';
import {
  FloorEntry,
  PRESET_FLOORS,
  PUBLIC_SPACES,
  PRIVATE_SPACES,
  SpaceCategory,
} from '../types/agreement';

interface LayoutStepProps {
  floors: FloorEntry[];
  activeFloorId: string | null;
  onSelectActiveFloor: (floorId: string) => void;
  onTogglePresetFloor: (floorName: string) => void;
  onAddCustomFloor: (floorName: string) => void;
  onRemoveFloor: (floorId: string) => void;
  onTogglePresetSpace: (floorId: string, spaceName: string, category: SpaceCategory) => void;
  onAddCustomSpace: (floorId: string, spaceName: string) => void;
  onDuplicateSpace: (floorId: string, spaceId: string) => void;
  onRenameSpace: (floorId: string, spaceId: string, newName: string) => void;
  onRemoveSpace: (floorId: string, spaceId: string) => void;
  onLoadSample: () => void;
  onNextStep: () => void;
}

export const LayoutStep: React.FC<LayoutStepProps> = ({
  floors,
  activeFloorId,
  onSelectActiveFloor,
  onTogglePresetFloor,
  onAddCustomFloor,
  onRemoveFloor,
  onTogglePresetSpace,
  onAddCustomSpace,
  onDuplicateSpace,
  onRenameSpace,
  onRemoveSpace,
  onLoadSample,
  onNextStep,
}) => {
  const [showCustomFloorInput, setShowCustomFloorInput] = useState(false);
  const [customFloorDraft, setCustomFloorDraft] = useState('');
  const [customSpaceDraft, setCustomSpaceDraft] = useState('');

  const activeFloor = floors.find((f) => f.id === activeFloorId) ?? floors[0] ?? null;
  const totalSpaces = floors.reduce((sum, f) => sum + f.spaces.length, 0);

  const handleCustomFloorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customFloorDraft.trim();
    if (!trimmed) return;
    onAddCustomFloor(trimmed);
    setCustomFloorDraft('');
  };

  const handleCustomSpaceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFloor) return;
    const trimmed = customSpaceDraft.trim();
    if (!trimmed) return;
    onAddCustomSpace(activeFloor.id, trimmed);
    setCustomSpaceDraft('');
  };

  const getBaseSpaceCount = (floor: FloorEntry, baseName: string) =>
    floor.spaces.filter((s) => s.baseName === baseName).length;

  const customFloors = floors.filter((f) => f.isCustom);

  return (
    <div className="space-y-6">
      {/* Section 1: Floor Selection */}
      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-5">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#181C1B]">1. 選擇樓層格局</h2>
            <p className="text-xs text-[#5C6562] mt-0.5">
              點選家中包含的樓層，可複選或新增其他樓層
            </p>
          </div>
          {floors.length === 0 ? (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B4D3E] hover:text-[#12362B] min-h-[36px] px-2 -mr-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              載入範例
            </button>
          ) : (
            <span className="text-xs text-[#5C6562] tabular-nums whitespace-nowrap shrink-0">
              已選 {floors.length} 層 · {totalSpaces} 空間
            </span>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {PRESET_FLOORS.map((floorName) => {
            const selected = floors.some((f) => !f.isCustom && f.name === floorName);
            return (
              <button
                key={floorName}
                type="button"
                onClick={() => onTogglePresetFloor(floorName)}
                aria-pressed={selected}
                className={`min-h-[46px] px-2 rounded-xl border text-sm font-medium transition-all duration-150 flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                  selected
                    ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                    : 'bg-[#F8F9F8] text-[#2B3230] border-[#E5E7EB] hover:border-[#BFC7C4] hover:bg-white'
                }`}
              >
                {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                <span>{floorName}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowCustomFloorInput((prev) => !prev)}
            aria-expanded={showCustomFloorInput}
            className={`min-h-[46px] px-2 rounded-xl border text-sm font-medium transition-all duration-150 flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] whitespace-nowrap ${
              showCustomFloorInput || customFloors.length > 0
                ? 'bg-[#EEF5F2] text-[#1B4D3E] border-[#1B4D3E]/40'
                : 'bg-[#F8F9F8] text-[#2B3230] border-dashed border-[#C7CECB] hover:border-[#1B4D3E]/50'
            }`}
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>其他</span>
          </button>
        </div>

        {/* Custom floor inline entry */}
        {(showCustomFloorInput || customFloors.length > 0) && (
          <div className="mt-4 pt-4 border-t border-[#EFF1F0] space-y-3">
            <form onSubmit={handleCustomFloorSubmit} className="flex gap-2">
              <input
                type="text"
                value={customFloorDraft}
                onChange={(e) => setCustomFloorDraft(e.target.value)}
                placeholder="輸入其他樓層名稱（例：6樓、頂樓、閣樓、B2）"
                className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#DCE0DE] bg-[#FAFBFB] text-sm text-[#181C1B] placeholder:text-[#8A9490] focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-colors"
              />
              <button
                type="submit"
                disabled={!customFloorDraft.trim()}
                className="min-h-[44px] px-4 rounded-xl bg-[#1B4D3E] text-white text-sm font-medium hover:bg-[#143B2F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                新增樓層
              </button>
            </form>

            {customFloors.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {customFloors.map((cf) => (
                  <div
                    key={cf.id}
                    className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-lg bg-[#EEF5F2] text-[#164033] text-xs font-medium"
                  >
                    <span>{cf.name}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveFloor(cf.id)}
                      aria-label={`移除 ${cf.name}`}
                      className="w-6 h-6 rounded-md hover:bg-[#1B4D3E]/10 flex items-center justify-center text-[#164033] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 2: Floor Space Selection */}
      {floors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center">
          <p className="text-sm font-medium text-[#2B3230]">尚未選擇任何樓層</p>
          <p className="text-xs text-[#5C6562] mt-1">
            請先在上方點選樓層（例如 1樓、2樓 或 平面一層），即可快速配置各樓層空間。
          </p>
        </div>
      ) : (
        <section className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-5">
          {/* Active floor switcher */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-3">
              <h2 className="text-base font-semibold text-[#181C1B]">2. 配置各樓層空間</h2>
              <span className="text-xs text-[#5C6562]">點擊切換樓層</span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
              {floors.map((floor) => {
                const isActive = activeFloor?.id === floor.id;
                return (
                  <button
                    key={floor.id}
                    type="button"
                    onClick={() => onSelectActiveFloor(floor.id)}
                    className={`min-h-[44px] px-3.5 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                      isActive
                        ? 'bg-[#181C1B] text-white border-[#181C1B]'
                        : 'bg-[#F6F7F6] text-[#3B4441] border-transparent hover:border-[#D7DCDA]'
                    }`}
                  >
                    <span>{floor.name}</span>
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? 'text-white/75' : 'text-[#6B7470]'
                      }`}
                    >
                      {floor.spaces.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeFloor && (
            <div className="space-y-5 pt-1">
              {/* Public Areas */}
              <div>
                <div className="flex items-baseline justify-between mb-2.5">
                  <h3 className="text-xs font-semibold text-[#5C6562]">
                    {activeFloor.name} · 公共區域
                  </h3>
                  <span className="text-xs text-[#8A9490]">點選即可加入或取消</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {PUBLIC_SPACES.map((spaceName) => {
                    const count = getBaseSpaceCount(activeFloor, spaceName);
                    const selected = count > 0;
                    return (
                      <button
                        key={spaceName}
                        type="button"
                        onClick={() => onTogglePresetSpace(activeFloor.id, spaceName, 'public')}
                        aria-pressed={selected}
                        className={`min-h-[44px] px-2.5 rounded-xl border text-sm font-medium transition-all duration-150 flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                          selected
                            ? 'bg-[#EEF5F2] text-[#164033] border-[#1B4D3E]'
                            : 'bg-white text-[#2B3230] border-[#E5E7EB] hover:border-[#BFC7C4] hover:bg-[#FAFBFB]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#1B4D3E]" />}
                        <span>{spaceName}</span>
                        {count > 1 && (
                          <span className="text-xs tabular-nums text-[#1B4D3E] font-semibold">
                            ×{count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Private Areas */}
              <div>
                <div className="flex items-baseline justify-between mb-2.5">
                  <h3 className="text-xs font-semibold text-[#5C6562]">
                    {activeFloor.name} · 私領域
                  </h3>
                  <span className="text-xs text-[#8A9490]">若同層有多間可在下方「+1間」</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {PRIVATE_SPACES.map((spaceName) => {
                    const count = getBaseSpaceCount(activeFloor, spaceName);
                    const selected = count > 0;
                    return (
                      <button
                        key={spaceName}
                        type="button"
                        onClick={() => onTogglePresetSpace(activeFloor.id, spaceName, 'private')}
                        aria-pressed={selected}
                        className={`min-h-[44px] px-2.5 rounded-xl border text-sm font-medium transition-all duration-150 flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                          selected
                            ? 'bg-[#EEF5F2] text-[#164033] border-[#1B4D3E]'
                            : 'bg-white text-[#2B3230] border-[#E5E7EB] hover:border-[#BFC7C4] hover:bg-[#FAFBFB]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#1B4D3E]" />}
                        <span>{spaceName}</span>
                        {count > 1 && (
                          <span className="text-xs tabular-nums text-[#1B4D3E] font-semibold">
                            ×{count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Space input */}
              <div className="pt-3 border-t border-[#EFF1F0]">
                <label
                  htmlFor="custom-space-input"
                  className="block text-xs font-semibold text-[#5C6562] mb-2"
                >
                  {activeFloor.name} · 新增其他空間
                </label>
                <form onSubmit={handleCustomSpaceSubmit} className="flex gap-2">
                  <input
                    id="custom-space-input"
                    type="text"
                    value={customSpaceDraft}
                    onChange={(e) => setCustomSpaceDraft(e.target.value)}
                    placeholder="例：玄關、洗衣間、孝親房、露台、車庫"
                    className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#DCE0DE] bg-[#FAFBFB] text-sm text-[#181C1B] placeholder:text-[#8A9490] focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!customSpaceDraft.trim()}
                    className="min-h-[44px] px-4 rounded-xl bg-[#181C1B] text-white text-sm font-medium hover:bg-[#2F3634] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    加入空間
                  </button>
                </form>
              </div>

              {/* Active Floor Selected Spaces List (for renaming / duplicating / removing) */}
              <div className="pt-4 border-t border-[#EFF1F0]">
                <div className="flex items-baseline justify-between mb-2">
                  <h3 className="text-xs font-semibold text-[#5C6562]">
                    {activeFloor.name} 已加入的空間（{activeFloor.spaces.length}）
                  </h3>
                  {activeFloor.spaces.length > 0 && (
                    <span className="text-xs text-[#8A9490]">可直接修改名稱或再加同類型空間</span>
                  )}
                </div>

                {activeFloor.spaces.length === 0 ? (
                  <p className="text-xs text-[#8A9490] py-3">
                    請點選上方公共區域、私領域，或輸入自訂空間名稱。
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFF1F0] border border-[#EFF1F0] rounded-xl overflow-hidden">
                    {activeFloor.spaces.map((space) => (
                      <div
                        key={space.id}
                        className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-[#FAFBFB] transition-colors"
                      >
                        <input
                          type="text"
                          value={space.name}
                          onChange={(e) =>
                            onRenameSpace(activeFloor.id, space.id, e.target.value)
                          }
                          aria-label="空間名稱"
                          className="flex-1 min-w-0 min-h-[40px] px-2 rounded-lg text-sm font-medium text-[#181C1B] bg-transparent hover:bg-[#F3F5F4] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1B4D3E] transition-colors"
                        />
                        <span className="text-xs text-[#7D8783] whitespace-nowrap shrink-0 hidden sm:inline">
                          {space.category === 'public'
                            ? '公共'
                            : space.category === 'private'
                            ? '私領域'
                            : '自訂'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDuplicateSpace(activeFloor.id, space.id)}
                          title={`再新增一間 ${space.baseName}`}
                          className="min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-[#1B4D3E] hover:bg-[#EEF5F2] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>+1間</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSpace(activeFloor.id, space.id)}
                          aria-label={`移除 ${space.name}`}
                          className="min-h-[40px] min-w-[40px] rounded-lg text-[#7D8783] hover:text-[#B42318] hover:bg-[#FEF3F2] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Section 3: Overall Floor-by-Floor Selected Spaces Summary */}
      {floors.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#181C1B]">各樓層空間總覽</h2>
              <p className="text-xs text-[#5C6562] mt-0.5">
                彙整目前各樓層已點選的所有空間，點擊樓層可快速切換編輯
              </p>
            </div>
            <span className="text-xs text-[#5C6562] tabular-nums whitespace-nowrap shrink-0">
              {floors.length} 層 · 共 {totalSpaces} 處
            </span>
          </div>

          <div className="divide-y divide-[#EFF1F0] border border-[#EFF1F0] rounded-xl overflow-hidden">
            {floors.map((floor) => {
              const isCurrent = activeFloor?.id === floor.id;
              return (
                <button
                  key={floor.id}
                  type="button"
                  onClick={() => onSelectActiveFloor(floor.id)}
                  className={`w-full text-left px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-4 transition-colors cursor-pointer ${
                    isCurrent ? 'bg-[#F4F8F6]' : 'bg-white hover:bg-[#FAFBFB]'
                  }`}
                >
                  <div className="flex items-baseline gap-2 sm:w-28 shrink-0">
                    <span className="text-sm font-bold text-[#181C1B]">{floor.name}</span>
                    <span className="text-xs text-[#6B7470] tabular-nums">
                      ({floor.spaces.length})
                    </span>
                  </div>
                  <div className="text-sm text-[#2B3230] leading-relaxed flex-1 min-w-0">
                    {floor.spaces.length === 0 ? (
                      <span className="text-xs text-[#96A09C]">尚未選擇空間</span>
                    ) : (
                      <span>{floor.spaces.map((s) => s.name).join('、')}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Next step CTA */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNextStep}
          disabled={totalSpaces === 0}
          className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-[#1B4D3E] text-white text-sm font-medium hover:bg-[#143B2F] disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.99] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>下一步：設定區域安排</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
