import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  ClipboardList,
  Wrench,
  FileDown,
  FileText,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Share2,
} from 'lucide-react';
import {
  AgreementData,
  BasicInfo,
  DOCUMENT_TITLE,
  FLOOR_SORT_ORDER,
  FloorEntry,
  ScheduleType,
  SpaceCategory,
  createEmptyAgreement,
  createSampleAgreement,
} from './types/agreement';
import { LayoutStep } from './components/LayoutStep';
import { ScheduleStep } from './components/ScheduleStep';
import { EquipmentStep } from './components/EquipmentStep';
import { ExportStep } from './components/ExportStep';
import { DocumentSheet } from './components/DocumentSheet';
import { exportToWord } from './utils/exportWord';
import { exportElementToPdf } from './utils/exportPdf';
import {
  DeliveryOutcome,
  GeneratedFile,
  canUseNativeFileShare,
  shareGeneratedFile,
  triggerDirectDownload,
} from './utils/fileDelivery';

type StepId = 'layout' | 'schedule' | 'equipment' | 'export';

const STORAGE_KEY = 'large_home_service_agreement_v1';

const STEPS: { id: StepId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'layout', label: '樓層格局', shortLabel: '格局', icon: Building2 },
  { id: 'schedule', label: '區域安排', shortLabel: '安排', icon: ClipboardList },
  { id: 'equipment', label: '機器與資料', shortLabel: '機器', icon: Wrench },
  { id: 'export', label: '預覽匯出', shortLabel: '匯出', icon: FileDown },
];

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function sortFloors(floors: FloorEntry[]): FloorEntry[] {
  return [...floors].sort((a, b) => {
    const orderA = !a.isCustom && a.name in FLOOR_SORT_ORDER ? FLOOR_SORT_ORDER[a.name] : 999;
    const orderB = !b.isCustom && b.name in FLOOR_SORT_ORDER ? FLOOR_SORT_ORDER[b.name] : 999;
    if (orderA !== orderB) return orderA - orderB;
    return 0;
  });
}

function loadInitialAgreement(): AgreementData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyAgreement();
    const parsed = JSON.parse(raw) as Omit<Partial<AgreementData>, 'basicInfo'> & {
      basicInfo?: Partial<BasicInfo> & { supervisorName?: string };
    };
    const fallback = createEmptyAgreement();
    const savedBasic: Partial<BasicInfo> & { supervisorName?: string } =
      parsed.basicInfo ?? {};
    return {
      basicInfo: {
        clientName: typeof savedBasic.clientName === 'string' ? savedBasic.clientName : '',
        assessmentDate:
          typeof savedBasic.assessmentDate === 'string'
            ? savedBasic.assessmentDate
            : fallback.basicInfo.assessmentDate,
        evaluatorName:
          typeof savedBasic.evaluatorName === 'string'
            ? savedBasic.evaluatorName
            : typeof savedBasic.supervisorName === 'string'
            ? savedBasic.supervisorName
            : '',
      },
      floors: Array.isArray(parsed.floors) ? parsed.floors : [],
      machines: Array.isArray(parsed.machines) ? parsed.machines : [],
      customMachine: typeof parsed.customMachine === 'string' ? parsed.customMachine : '',
      additionalNotes: typeof parsed.additionalNotes === 'string' ? parsed.additionalNotes : '',
    };
  } catch {
    return createEmptyAgreement();
  }
}

export default function App() {
  const [data, setData] = useState<AgreementData>(loadInitialAgreement);
  const [currentStep, setCurrentStep] = useState<StepId>('layout');
  const [activeFloorId, setActiveFloorId] = useState<string | null>(() => {
    const initial = loadInitialAgreement();
    return initial.floors[0]?.id ?? null;
  });
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [readyMobileFile, setReadyMobileFile] = useState<GeneratedFile | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const pdfCaptureRef = useRef<HTMLDivElement | null>(null);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [data]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Keep activeFloorId valid
  useEffect(() => {
    if (data.floors.length === 0) {
      if (activeFloorId !== null) setActiveFloorId(null);
      return;
    }
    const exists = data.floors.some((f) => f.id === activeFloorId);
    if (!exists) {
      setActiveFloorId(data.floors[0].id);
    }
  }, [data.floors, activeFloorId]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateStep = (step: StepId) => {
    setCurrentStep(step);
    scrollToTop();
  };

  // Floor handlers
  const handleTogglePresetFloor = (floorName: string) => {
    setData((prev) => {
      const existing = prev.floors.find((f) => !f.isCustom && f.name === floorName);
      if (existing) {
        return {
          ...prev,
          floors: prev.floors.filter((f) => f.id !== existing.id),
        };
      }
      const newFloor: FloorEntry = {
        id: createId('floor'),
        name: floorName,
        isCustom: false,
        spaces: [],
      };
      setActiveFloorId(newFloor.id);
      return {
        ...prev,
        floors: sortFloors([...prev.floors, newFloor]),
      };
    });
  };

  const handleAddCustomFloor = (floorName: string) => {
    const newFloor: FloorEntry = {
      id: createId('floor'),
      name: floorName,
      isCustom: true,
      spaces: [],
    };
    setData((prev) => ({
      ...prev,
      floors: [...prev.floors, newFloor],
    }));
    setActiveFloorId(newFloor.id);
  };

  const handleRemoveFloor = (floorId: string) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.filter((f) => f.id !== floorId),
    }));
  };

  // Space handlers
  const handleTogglePresetSpace = (
    floorId: string,
    spaceName: string,
    category: SpaceCategory
  ) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        const matching = floor.spaces.filter((s) => s.baseName === spaceName);
        if (matching.length > 0) {
          // Toggle off all instances if user taps active preset button
          return {
            ...floor,
            spaces: floor.spaces.filter((s) => s.baseName !== spaceName),
          };
        }
        return {
          ...floor,
          spaces: [
            ...floor.spaces,
            {
              id: createId('space'),
              name: spaceName,
              baseName: spaceName,
              category,
              schedule: 'unset',
              note: '',
            },
          ],
        };
      }),
    }));
  };

  const handleAddCustomSpace = (floorId: string, spaceName: string) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        return {
          ...floor,
          spaces: [
            ...floor.spaces,
            {
              id: createId('space'),
              name: spaceName,
              baseName: spaceName,
              category: 'custom',
              schedule: 'unset',
              note: '',
            },
          ],
        };
      }),
    }));
  };

  const handleDuplicateSpace = (floorId: string, spaceId: string) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        const source = floor.spaces.find((s) => s.id === spaceId);
        if (!source) return floor;
        const sameBaseCount = floor.spaces.filter(
          (s) => s.baseName === source.baseName
        ).length;
        const nextIndex = sameBaseCount + 1;
        const newSpace = {
          id: createId('space'),
          name: `${source.baseName} ${nextIndex}`,
          baseName: source.baseName,
          category: source.category,
          schedule: 'unset' as ScheduleType,
          note: '',
        };
        const sourceIdx = floor.spaces.findIndex((s) => s.id === spaceId);
        const updatedSpaces = [...floor.spaces];
        updatedSpaces.splice(sourceIdx + 1, 0, newSpace);
        return { ...floor, spaces: updatedSpaces };
      }),
    }));
  };

  const handleRenameSpace = (floorId: string, spaceId: string, newName: string) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        return {
          ...floor,
          spaces: floor.spaces.map((s) =>
            s.id === spaceId ? { ...s, name: newName } : s
          ),
        };
      }),
    }));
  };

  const handleRemoveSpace = (floorId: string, spaceId: string) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        return {
          ...floor,
          spaces: floor.spaces.filter((s) => s.id !== spaceId),
        };
      }),
    }));
  };

  // Schedule & Note handlers
  const handleChangeSchedule = (
    floorId: string,
    spaceId: string,
    schedule: ScheduleType
  ) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        return {
          ...floor,
          spaces: floor.spaces.map((s) =>
            s.id === spaceId ? { ...s, schedule } : s
          ),
        };
      }),
    }));
  };

  const handleBatchFloorSchedule = (floorId: string, schedule: ScheduleType) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        return {
          ...floor,
          spaces: floor.spaces.map((s) => ({ ...s, schedule })),
        };
      }),
    }));
  };

  const handleChangeNote = (floorId: string, spaceId: string, note: string) => {
    setData((prev) => ({
      ...prev,
      floors: prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        return {
          ...floor,
          spaces: floor.spaces.map((s) =>
            s.id === spaceId ? { ...s, note } : s
          ),
        };
      }),
    }));
  };

  // Machine & Basic Info handlers
  const handleToggleMachine = (machineId: string) => {
    setData((prev) => {
      const exists = prev.machines.includes(machineId);
      return {
        ...prev,
        machines: exists
          ? prev.machines.filter((m) => m !== machineId)
          : [...prev.machines, machineId],
      };
    });
  };

  const handleChangeBasicInfo = <K extends keyof BasicInfo>(
    field: K,
    value: BasicInfo[K]
  ) => {
    setData((prev) => ({
      ...prev,
      basicInfo: {
        ...prev.basicInfo,
        [field]: value,
      },
    }));
  };

  // Sample & Reset handlers
  const handleLoadSample = () => {
    const sample = createSampleAgreement();
    setData(sample);
    setActiveFloorId(sample.floors[0]?.id ?? null);
    setToast({ type: 'success', message: '已載入雙層住宅範例資料' });
  };

  const handleConfirmReset = () => {
    const fresh = createEmptyAgreement();
    setData(fresh);
    setActiveFloorId(null);
    setCurrentStep('layout');
    setShowResetConfirm(false);
    setToast({ type: 'success', message: '已清空表單，可開始新的現場評估' });
  };

  const handleDeliveryOutcome = (outcome: DeliveryOutcome, label: string) => {
    if (outcome.status === 'downloaded') {
      setToast({ type: 'success', message: `${label} 檔案已開始下載` });
    } else if (outcome.status === 'shared') {
      setToast({ type: 'success', message: `已完成 ${label} 檔案分享／儲存` });
    } else if (outcome.status === 'needs_mobile_action') {
      setReadyMobileFile(outcome.file);
    }
  };

  // Export handlers
  const handleExportWord = async () => {
    setIsExportingWord(true);
    try {
      const outcome = await exportToWord(data);
      handleDeliveryOutcome(outcome, 'Word (.docx)');
    } catch {
      setToast({ type: 'error', message: 'Word 匯出失敗，請稍後再試' });
    } finally {
      setIsExportingWord(false);
    }
  };

  const handleExportPdf = async () => {
    if (!pdfCaptureRef.current) return;
    setIsExportingPdf(true);
    try {
      const outcome = await exportElementToPdf(pdfCaptureRef.current, data);
      handleDeliveryOutcome(outcome, 'PDF (.pdf)');
    } catch {
      setToast({
        type: 'error',
        message: 'PDF 產生失敗，請稍後再試或改下載 Word 檔',
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleMobileShareReadyFile = async () => {
    if (!readyMobileFile) return;
    const result = await shareGeneratedFile(readyMobileFile);
    if (result === 'shared') {
      setReadyMobileFile(null);
      setToast({
        type: 'success',
        message: `已完成 ${readyMobileFile.formatLabel} 檔案分享／儲存`,
      });
    } else if (result === 'unsupported') {
      // Fallback to forced attachment download if browser blocks Web Share
      triggerDirectDownload(readyMobileFile, true);
      setReadyMobileFile(null);
      setToast({
        type: 'success',
        message: `${readyMobileFile.formatLabel} 檔案已觸發下載`,
      });
    }
  };

  const handleMobileDownloadReadyFile = () => {
    if (!readyMobileFile) return;
    triggerDirectDownload(readyMobileFile, true);
    setReadyMobileFile(null);
    setToast({
      type: 'success',
      message: `${readyMobileFile.formatLabel} 檔案已開始下載`,
    });
  };

  const totalSpaces = data.floors.reduce((sum, f) => sum + f.spaces.length, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F6] text-[#181C1B]">
      {/* Top Bar: Clean 3-zone contract on desktop, compact 56px bar on mobile */}
      <header className="no-print sticky top-0 z-30 h-14 lg:h-16 bg-white/92 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => navigateStep('layout')}
            className="text-base sm:text-lg font-bold tracking-tight text-[#181C1B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {DOCUMENT_TITLE}
          </button>

          {/* Zone 2: 4 clean single-line navigation links (Desktop) */}
          <nav
            aria-label="填寫步驟"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {STEPS.map((step, idx) => {
              const active = currentStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => navigateStep(step.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#1B4D3E] text-[#181C1B] font-semibold'
                      : 'border-transparent text-[#5C6562] hover:text-[#181C1B]'
                  }`}
                >
                  {idx + 1}. {step.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigateStep('export')}
              className="hidden lg:inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#1B4D3E] text-white text-xs font-semibold hover:bg-[#143B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>匯出檔案</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="lg:hidden min-h-[44px] px-2.5 -mr-2 rounded-lg text-xs font-medium text-[#5C6562] hover:text-[#181C1B] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重填</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="no-print flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* Left Interactive Form Column */}
          <div className={currentStep === 'export' ? 'lg:col-span-7' : 'lg:col-span-7'}>
            {currentStep === 'layout' && (
              <LayoutStep
                floors={data.floors}
                activeFloorId={activeFloorId}
                onSelectActiveFloor={setActiveFloorId}
                onTogglePresetFloor={handleTogglePresetFloor}
                onAddCustomFloor={handleAddCustomFloor}
                onRemoveFloor={handleRemoveFloor}
                onTogglePresetSpace={handleTogglePresetSpace}
                onAddCustomSpace={handleAddCustomSpace}
                onDuplicateSpace={handleDuplicateSpace}
                onRenameSpace={handleRenameSpace}
                onRemoveSpace={handleRemoveSpace}
                onLoadSample={handleLoadSample}
                onNextStep={() => navigateStep('schedule')}
              />
            )}

            {currentStep === 'schedule' && (
              <ScheduleStep
                floors={data.floors}
                onChangeSchedule={handleChangeSchedule}
                onChangeNote={handleChangeNote}
                onBatchFloorSchedule={handleBatchFloorSchedule}
                onPrevStep={() => navigateStep('layout')}
                onNextStep={() => navigateStep('equipment')}
              />
            )}

            {currentStep === 'equipment' && (
              <EquipmentStep
                machines={data.machines}
                customMachine={data.customMachine}
                basicInfo={data.basicInfo}
                additionalNotes={data.additionalNotes}
                onToggleMachine={handleToggleMachine}
                onChangeCustomMachine={(val) =>
                  setData((prev) => ({ ...prev, customMachine: val }))
                }
                onChangeBasicInfo={handleChangeBasicInfo}
                onChangeAdditionalNotes={(val) =>
                  setData((prev) => ({ ...prev, additionalNotes: val }))
                }
                onPrevStep={() => navigateStep('schedule')}
                onNextStep={() => navigateStep('export')}
              />
            )}

            {currentStep === 'export' && (
              <ExportStep
                data={data}
                isExportingWord={isExportingWord}
                isExportingPdf={isExportingPdf}
                onExportWord={handleExportWord}
                onExportPdf={handleExportPdf}
                onPrevStep={() => navigateStep('equipment')}
                onRequestReset={() => setShowResetConfirm(true)}
              />
            )}
          </div>

          {/* Right Live Preview & Quick Export Sidebar (Desktop ≥ 1024px) */}
          <aside className="hidden lg:block lg:col-span-5 sticky top-24 space-y-3">
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#181C1B]">即時文件預覽</h2>
                <span className="text-xs text-[#6B7470] tabular-nums">
                  {data.floors.length} 層 · {totalSpaces} 處空間
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportWord}
                  disabled={isExportingWord || isExportingPdf}
                  className="min-h-[42px] px-3 rounded-xl bg-[#1B4D3E] text-white text-xs font-semibold hover:bg-[#143B2F] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {isExportingWord ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span>下載 Word</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={isExportingWord || isExportingPdf}
                  className="min-h-[42px] px-3 rounded-xl bg-[#181C1B] text-white text-xs font-semibold hover:bg-[#2F3634] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {isExportingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5" />
                  )}
                  <span>下載 PDF</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE0DE] bg-white overflow-hidden max-h-[calc(100vh-14.5rem)] overflow-y-auto shadow-xs">
              <DocumentSheet data={data} compact />
            </div>

            <div className="flex items-center justify-between px-1">
              <span className="text-xs text-[#7D8783]">填寫內容已自動暫存於本機</span>
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="text-xs font-medium text-[#6B7470] hover:text-[#B42318] transition-colors cursor-pointer"
              >
                清空重填
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Fixed Mobile Bottom Tab Bar (Thumb Reach Zone) */}
      <nav
        aria-label="行動版步驟導覽"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] pb-safe"
      >
        <div className="grid grid-cols-4 h-16">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const active = currentStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => navigateStep(step.id)}
                className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#1B4D3E]' : 'text-[#6B7470]'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
                <span className={`text-[11px] tracking-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                  {step.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Dedicated Fixed-Width A4 Container for Reliable High-DPI PDF Capture & Native Print */}
      <div
        aria-hidden="true"
        className="fixed left-[-10000px] top-0 w-[794px] pointer-events-none opacity-100"
      >
        <div ref={pdfCaptureRef} className="w-[794px] bg-white">
          <DocumentSheet data={data} />
        </div>
      </div>

      {/* Print-only clean A4 sheet */}
      <div className="hidden print-only-sheet">
        <DocumentSheet data={data} />
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#181C1B] text-white text-xs font-medium shadow-lg flex items-center gap-2 whitespace-nowrap"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#FCA5A5] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Mobile Ready File Bottom Sheet (Fresh tap gesture for iOS Safari Share/Save & Forced Download) */}
      {readyMobileFile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-file-ready-title"
          className="no-print fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="mobile-file-ready-title"
                  className="text-base font-semibold text-[#181C1B]"
                >
                  {readyMobileFile.formatLabel} 檔案已準備完成
                </h2>
                <p className="text-xs text-[#5C6562] mt-1 truncate">
                  {readyMobileFile.fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReadyMobileFile(null)}
                aria-label="關閉"
                className="w-9 h-9 -mt-1 -mr-1 rounded-lg text-[#6B7470] hover:bg-[#F3F5F4] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {canUseNativeFileShare(readyMobileFile) && (
                <button
                  type="button"
                  onClick={handleMobileShareReadyFile}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#1B4D3E] text-white text-sm font-semibold hover:bg-[#143B2F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>儲存到手機 / 分享至 LINE</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleMobileDownloadReadyFile}
                className={`w-full min-h-[48px] px-4 rounded-xl text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
                  canUseNativeFileShare(readyMobileFile)
                    ? 'border border-[#DCE0DE] bg-white text-[#181C1B] hover:bg-[#F6F7F6]'
                    : 'bg-[#1B4D3E] text-white hover:bg-[#143B2F]'
                }`}
              >
                <FileDown className="w-4 h-4" />
                <span>直接下載檔案</span>
              </button>
            </div>

            <p className="text-[11px] text-[#7D8783] leading-relaxed">
              提示：點選「儲存到手機 / 分享至 LINE」後可選擇「儲存到檔案」或直接傳給客戶。若使用 LINE 內建瀏覽器開啟而無法存檔，請點右下角改用 Safari / Chrome 開啟。
            </p>
          </div>
        </div>
      )}

      {/* Custom Reset Confirmation Modal (No window.confirm) */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          className="no-print fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="reset-modal-title" className="text-base font-semibold text-[#181C1B]">
                  確定清空目前填寫內容？
                </h2>
                <p className="text-xs text-[#5C6562] mt-1 leading-relaxed">
                  清空後將移除已選擇的樓層、空間設定、說明與機器勾選，並開始一份全新表單。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                aria-label="關閉"
                className="w-9 h-9 -mt-1 -mr-1 rounded-lg text-[#6B7470] hover:bg-[#F3F5F4] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[44px] rounded-xl border border-[#DCE0DE] bg-white text-sm font-medium text-[#2B3230] hover:bg-[#F6F7F6] transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[44px] rounded-xl bg-[#B42318] text-white text-sm font-medium hover:bg-[#912018] transition-colors cursor-pointer"
              >
                確認清空
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
