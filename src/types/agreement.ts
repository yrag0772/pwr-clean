export type ScheduleType = 'must' | 'rotate' | 'exclude' | 'unset';

export type AssignedScheduleType = 'must' | 'rotate' | 'exclude';

export type SpaceCategory = 'public' | 'private' | 'custom';

export interface SpaceItem {
  id: string;
  name: string;
  baseName: string;
  category: SpaceCategory;
  schedule: ScheduleType;
  note: string;
}

export interface FloorEntry {
  id: string;
  name: string;
  isCustom: boolean;
  spaces: SpaceItem[];
}

export interface BasicInfo {
  clientName: string;
  assessmentDate: string;
  evaluatorName: string;
}

export interface AgreementData {
  basicInfo: BasicInfo;
  floors: FloorEntry[];
  machines: string[];
  customMachine: string;
  additionalNotes: string;
}

export const DOCUMENT_TITLE = '大坪數服務區域約定表';

export const ROTATE_REMINDER_TEXT = '當天輪做區域範圍增加時，需與必做區域協調互換';

export const FINAL_FOOTER_REMINDER =
  '※此份表單填寫三份:督導寫完一份,可以請家管員同步填寫一份';

export const PRESET_FLOORS = [
  '平面一層',
  'B1',
  '1樓',
  '2樓',
  '3樓',
  '4樓',
  '5樓',
] as const;

export const PUBLIC_SPACES = [
  '客廳',
  '餐廳',
  '廚房',
  '陽台',
  '樓梯',
  '神明廳',
  '遊戲室',
  '儲藏室',
  '視聽室',
  '健身房',
] as const;

export const PRIVATE_SPACES = [
  '套房',
  '房間',
  '衛浴',
  '廁所',
  '穿衣間',
  '書房',
  '和室',
] as const;

export const MACHINE_OPTIONS = [
  { id: '吸塵器', label: '吸塵器', description: '一般地面吸塵與邊角除塵' },
  { id: '掃地機', label: '掃地機', description: '自動化地面巡航清掃輔助' },
  { id: '吸拖機', label: '吸拖機', description: '乾濕同步吸塵與拖地清潔' },
] as const;

export const SCHEDULE_META: Record<
  ScheduleType,
  {
    shortLabel: string;
    groupTitle: string;
    activeClass: string;
    surfaceBg: string;
    textColor: string;
    borderColor: string;
    hexBg: string;
    hexText: string;
    hexBorder: string;
  }
> = {
  must: {
    shortLabel: '每次必做',
    groupTitle: '每次必做區域',
    activeClass: 'bg-[#1B4D3E] text-white border-[#1B4D3E]',
    surfaceBg: 'bg-[#EEF5F2]',
    textColor: 'text-[#164033]',
    borderColor: 'border-[#C6DDD3]',
    hexBg: '#EEF5F2',
    hexText: '#164033',
    hexBorder: '#C6DDD3',
  },
  rotate: {
    shortLabel: '輪做',
    groupTitle: '輪做區域',
    activeClass: 'bg-[#9A5B13] text-white border-[#9A5B13]',
    surfaceBg: 'bg-[#FDF6EC]',
    textColor: 'text-[#824B0D]',
    borderColor: 'border-[#EDD5B3]',
    hexBg: '#FDF6EC',
    hexText: '#824B0D',
    hexBorder: '#EDD5B3',
  },
  exclude: {
    shortLabel: '不做',
    groupTitle: '不做區域',
    activeClass: 'bg-[#4B5552] text-white border-[#4B5552]',
    surfaceBg: 'bg-[#F2F4F3]',
    textColor: 'text-[#4B5552]',
    borderColor: 'border-[#D5DBD9]',
    hexBg: '#F2F4F3',
    hexText: '#4B5552',
    hexBorder: '#D5DBD9',
  },
  unset: {
    shortLabel: '未選擇',
    groupTitle: '未選擇區域',
    activeClass: 'bg-[#DC2626] text-white border-[#DC2626]',
    surfaceBg: 'bg-[#FEF2F2]',
    textColor: 'text-[#B91C1C]',
    borderColor: 'border-[#FECACA]',
    hexBg: '#FEF2F2',
    hexText: '#B91C1C',
    hexBorder: '#FECACA',
  },
};

export const FLOOR_SORT_ORDER: Record<string, number> = {
  平面一層: 0,
  B1: 1,
  '1樓': 2,
  '2樓': 3,
  '3樓': 4,
  '4樓': 5,
  '5樓': 6,
};

export function createTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyAgreement(): AgreementData {
  return {
    basicInfo: {
      clientName: '',
      assessmentDate: createTodayDateString(),
      evaluatorName: '',
    },
    floors: [],
    machines: [],
    customMachine: '',
    additionalNotes: '',
  };
}

export function createSampleAgreement(): AgreementData {
  return {
    basicInfo: {
      clientName: '林小姐',
      assessmentDate: createTodayDateString(),
      evaluatorName: '陳督導',
    },
    floors: [
      {
        id: 'floor-1f',
        name: '1樓',
        isCustom: false,
        spaces: [
          {
            id: 'sp-1',
            name: '客廳',
            baseName: '客廳',
            category: 'public',
            schedule: 'must',
            note: '地板吸拖、茶几與電視櫃除塵',
          },
          {
            id: 'sp-2',
            name: '餐廳',
            baseName: '餐廳',
            category: 'public',
            schedule: 'must',
            note: '餐桌擦拭與餐椅歸位',
          },
          {
            id: 'sp-3',
            name: '廚房',
            baseName: '廚房',
            category: 'public',
            schedule: 'must',
            note: '流理台、瓦斯爐面與水槽刷洗',
          },
          {
            id: 'sp-4',
            name: '廁所',
            baseName: '廁所',
            category: 'private',
            schedule: 'must',
            note: '馬桶、洗手台與鏡面水垢清潔',
          },
          {
            id: 'sp-5',
            name: '陽台',
            baseName: '陽台',
            category: 'public',
            schedule: 'rotate',
            note: '落葉清掃與地板沖刷',
          },
          {
            id: 'sp-6',
            name: '儲藏室',
            baseName: '儲藏室',
            category: 'public',
            schedule: 'exclude',
            note: '私人物品堆放不進入打掃',
          },
        ],
      },
      {
        id: 'floor-2f',
        name: '2樓',
        isCustom: false,
        spaces: [
          {
            id: 'sp-7',
            name: '套房（主臥）',
            baseName: '套房',
            category: 'private',
            schedule: 'must',
            note: '地板吸拖、床單整平、衛浴乾濕分離清潔',
          },
          {
            id: 'sp-8',
            name: '穿衣間',
            baseName: '穿衣間',
            category: 'private',
            schedule: 'rotate',
            note: '地面除塵，不移動衣物擺放',
          },
          {
            id: 'sp-9',
            name: '書房',
            baseName: '書房',
            category: 'private',
            schedule: 'rotate',
            note: '僅清理地面與倒垃圾，書桌文件勿動',
          },
          {
            id: 'sp-10',
            name: '房間 2',
            baseName: '房間',
            category: 'private',
            schedule: 'exclude',
            note: '客房未使用暫不清潔',
          },
        ],
      },
    ],
    machines: ['吸塵器', '吸拖機'],
    customMachine: '',
    additionalNotes: '客戶家中地板為實木材質，吸拖機水量請調整至最低檔。',
  };
}

export interface GroupedSpaceItem {
  floorName: string;
  space: SpaceItem;
}

export function groupSpacesBySchedule(
  floors: FloorEntry[]
): Record<ScheduleType, GroupedSpaceItem[]> {
  const result: Record<ScheduleType, GroupedSpaceItem[]> = {
    must: [],
    rotate: [],
    exclude: [],
    unset: [],
  };

  for (const floor of floors) {
    for (const space of floor.spaces) {
      const key: ScheduleType =
        space.schedule === 'must' ||
        space.schedule === 'rotate' ||
        space.schedule === 'exclude'
          ? space.schedule
          : 'unset';
      result[key].push({
        floorName: floor.name,
        space,
      });
    }
  }

  return result;
}
