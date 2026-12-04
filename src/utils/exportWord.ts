import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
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
import { DeliveryOutcome, deliverGeneratedFile } from './fileDelivery';

const FONT_NAME = 'Microsoft JhengHei';

const THIN_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: 'CFD5D3',
};

const ALL_BORDERS = {
  top: THIN_BORDER,
  bottom: THIN_BORDER,
  left: THIN_BORDER,
  right: THIN_BORDER,
};

function makeCell(
  children: Paragraph[],
  options?: {
    widthPercent?: number;
    fill?: string;
    columnSpan?: number;
  }
): TableCell {
  return new TableCell({
    children,
    columnSpan: options?.columnSpan,
    width: options?.widthPercent
      ? { size: options.widthPercent, type: WidthType.PERCENTAGE }
      : undefined,
    shading: options?.fill
      ? { type: ShadingType.CLEAR, color: 'auto', fill: options.fill }
      : undefined,
    borders: ALL_BORDERS,
    margins: {
      top: 90,
      bottom: 90,
      left: 130,
      right: 130,
    },
  });
}

function makeSectionHeading(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 260, after: 110 },
    border: {
      bottom: {
        style: BorderStyle.SINGLE,
        size: 6,
        color: '1B4D3E',
      },
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        size: 24, // 12pt
        font: FONT_NAME,
        color: '181C1B',
      }),
    ],
  });
}

function makeText(
  text: string,
  options?: {
    bold?: boolean;
    size?: number;
    color?: string;
  }
): TextRun {
  return new TextRun({
    text,
    bold: options?.bold,
    size: options?.size ?? 20, // 10pt
    font: FONT_NAME,
    color: options?.color ?? '181C1B',
  });
}

export function buildExportFileName(data: AgreementData, ext: 'docx' | 'pdf'): string {
  const safeClient = data.basicInfo.clientName
    .trim()
    .replace(/[\\/:*?"<>|\s]+/g, '');
  const datePart = (data.basicInfo.assessmentDate || '').replace(/-/g, '');
  const suffix = [safeClient, datePart].filter(Boolean).join('_');
  return suffix ? `${DOCUMENT_TITLE}_${suffix}.${ext}` : `${DOCUMENT_TITLE}.${ext}`;
}

export async function exportToWord(data: AgreementData): Promise<DeliveryOutcome> {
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

  // Basic Info Table (使用者姓名 & 評估者姓名)
  const basicInfoTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          makeCell(
            [
              new Paragraph({
                children: [
                  makeText('使用者姓名：', { bold: true, color: '4B5552' }),
                  makeText(basicInfo.clientName || '____________________'),
                ],
              }),
            ],
            { widthPercent: 50 }
          ),
          makeCell(
            [
              new Paragraph({
                children: [
                  makeText('評估者姓名：', { bold: true, color: '4B5552' }),
                  makeText(basicInfo.evaluatorName || '____________________'),
                ],
              }),
            ],
            { widthPercent: 50 }
          ),
        ],
      }),
    ],
  });

  // Floor-by-Floor Space Details Table
  const detailTableRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        makeCell([new Paragraph({ children: [makeText('樓層', { bold: true })] })], {
          widthPercent: 14,
          fill: 'F3F5F4',
        }),
        makeCell([new Paragraph({ children: [makeText('空間名稱', { bold: true })] })], {
          widthPercent: 22,
          fill: 'F3F5F4',
        }),
        makeCell(
          [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [makeText('區域安排', { bold: true })],
            }),
          ],
          { widthPercent: 18, fill: 'F3F5F4' }
        ),
        makeCell([new Paragraph({ children: [makeText('處理說明', { bold: true })] })], {
          widthPercent: 46,
          fill: 'F3F5F4',
        }),
      ],
    }),
  ];

  if (allRows.length === 0) {
    detailTableRows.push(
      new TableRow({
        children: [
          makeCell(
            [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [makeText('尚未加入任何空間項目', { color: '7D8783' })],
              }),
            ],
            { columnSpan: 4 }
          ),
        ],
      })
    );
  } else {
    for (const { floorName, space } of allRows) {
      const meta = SCHEDULE_META[space.schedule] ?? SCHEDULE_META.unset;
      detailTableRows.push(
        new TableRow({
          children: [
            makeCell([new Paragraph({ children: [makeText(floorName, { bold: true })] })], {
              widthPercent: 14,
            }),
            makeCell([new Paragraph({ children: [makeText(space.name)] })], {
              widthPercent: 22,
            }),
            makeCell(
              [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    makeText(meta.shortLabel, {
                      bold: true,
                      color: meta.hexText.replace('#', ''),
                    }),
                  ],
                }),
              ],
              {
                widthPercent: 18,
                fill: meta.hexBg.replace('#', ''),
              }
            ),
            makeCell(
              [
                new Paragraph({
                  children: [makeText(space.note.trim() || '—', { color: '3B4441' })],
                }),
              ],
              { widthPercent: 46 }
            ),
          ],
        })
      );
    }
  }

  const detailTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: detailTableRows,
  });

  // Grouped Summary Table (每次必做區域 / 輪做區域 / 不做區域 [+ 未選擇區域 if any])
  const primaryTypes: AssignedScheduleType[] = ['must', 'rotate', 'exclude'];
  const summaryTypes: ScheduleType[] =
    grouped.unset.length > 0 ? [...primaryTypes, 'unset'] : primaryTypes;

  const summaryRows: TableRow[] = summaryTypes.map((type) => {
    const meta = SCHEDULE_META[type];
    const items = grouped[type];
    const contentParagraphs: Paragraph[] =
      items.length === 0
        ? [new Paragraph({ children: [makeText('無', { color: '8A9490' })] })]
        : items.map(
            ({ floorName, space }) =>
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  makeText(`${floorName} ${space.name}`, { bold: true }),
                  ...(space.note.trim()
                    ? [makeText(`（${space.note.trim()}）`, { color: '525B58' })]
                    : []),
                ],
              })
          );

    return new TableRow({
      children: [
        makeCell(
          [
            new Paragraph({
              children: [
                makeText(meta.groupTitle, {
                  bold: true,
                  color: meta.hexText.replace('#', ''),
                }),
              ],
            }),
            new Paragraph({
              spacing: { before: 40 },
              children: [
                makeText(`共 ${items.length} 處`, {
                  size: 18,
                  color: meta.hexText.replace('#', ''),
                }),
              ],
            }),
          ],
          {
            widthPercent: 24,
            fill: meta.hexBg.replace('#', ''),
          }
        ),
        makeCell(contentParagraphs, { widthPercent: 76 }),
      ],
    });
  });

  const summaryTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: summaryRows,
  });

  // Rotate Reminder Box
  const rotateReminderTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'FDF8EE' },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: 'E6D5B8' },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: 'E6D5B8' },
              left: { style: BorderStyle.SINGLE, size: 4, color: 'E6D5B8' },
              right: { style: BorderStyle.SINGLE, size: 4, color: 'E6D5B8' },
            },
            margins: { top: 100, bottom: 100, left: 160, right: 160 },
            children: [
              new Paragraph({
                children: [
                  makeText(`提醒：${ROTATE_REMINDER_TEXT}`, {
                    bold: true,
                    color: '7A460B',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // Machine checklist line
  const machineRuns: TextRun[] = [];
  MACHINE_OPTIONS.forEach((opt, idx) => {
    const checked = machines.includes(opt.id);
    if (idx > 0) {
      machineRuns.push(makeText('      '));
    }
    machineRuns.push(
      makeText(`${checked ? '☑' : '☐'} ${opt.label}`, {
        bold: checked,
        color: checked ? '164033' : '5C6562',
      })
    );
  });

  const sectionsChildren: (Paragraph | Table)[] = [
    // Title
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: DOCUMENT_TITLE,
          bold: true,
          size: 36, // 18pt
          font: FONT_NAME,
          color: '181C1B',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 12,
          color: '181C1B',
        },
      },
      children: [
        makeText(
          `評估日期：${basicInfo.assessmentDate || '____年____月____日'}`,
          { size: 19, color: '5C6562' }
        ),
      ],
    }),
    new Paragraph({ spacing: { before: 80 }, children: [] }),
    basicInfoTable,

    // Section 1: Floor Layout
    makeSectionHeading('一、樓層格局'),
    new Paragraph({
      spacing: { after: 100 },
      children: [
        makeText('涵蓋樓層：', { bold: true, color: '4B5552' }),
        makeText(floorNamesText, { bold: true }),
        makeText(`（共 ${floors.length} 層 · ${allRows.length} 處空間）`, {
          color: '5C6562',
        }),
      ],
    }),

    // Section 2: Space Details
    makeSectionHeading('二、各樓層空間與清潔說明'),
    detailTable,

    // Section 3: Grouped Zone Summary
    makeSectionHeading('三、區域安排彙整'),
    summaryTable,
    new Paragraph({ spacing: { before: 120 }, children: [] }),
    rotateReminderTable,

    // Section 4: Machine Assistance
    makeSectionHeading('四、機器輔助'),
    new Paragraph({
      spacing: { after: 80 },
      children: machineRuns,
    }),
  ];

  if (customMachine.trim()) {
    sectionsChildren.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          makeText('其他設備說明：', { bold: true, color: '4B5552' }),
          makeText(customMachine.trim()),
        ],
      })
    );
  }

  if (additionalNotes.trim()) {
    sectionsChildren.push(makeSectionHeading('五、額外說明'));
    additionalNotes
      .trim()
      .split(/\r?\n/)
      .forEach((line) => {
        sectionsChildren.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [makeText(line)],
          })
        );
      });
  }

  // Mandatory Footer Notice (No signature fields)
  sectionsChildren.push(
    new Paragraph({
      spacing: { before: 300 },
      border: {
        top: {
          style: BorderStyle.SINGLE,
          size: 10,
          color: '181C1B',
        },
      },
      children: [
        new TextRun({
          text: FINAL_FOOTER_REMINDER,
          bold: true,
          size: 20,
          font: FONT_NAME,
          color: '181C1B',
        }),
      ],
    })
  );

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: FONT_NAME,
            size: 20,
            color: '181C1B',
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips
              height: 16838, // A4 height in twips
            },
            margin: {
              top: 900,
              right: 900,
              bottom: 900,
              left: 900,
            },
          },
        },
        children: sectionsChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = buildExportFileName(data, 'docx');

  return deliverGeneratedFile({
    blob,
    fileName,
    mimeType:
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    formatLabel: 'Word',
  });
}
