import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import { AgreementData } from '../types/agreement';
import { buildExportFileName } from './exportWord';
import { DeliveryOutcome, deliverGeneratedFile } from './fileDelivery';

export async function exportElementToPdf(
  element: HTMLElement,
  data: AgreementData
): Promise<DeliveryOutcome> {
  // Ensure web fonts (Noto Sans TC) are ready before rendering to canvas
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#FFFFFF',
    logging: false,
    windowWidth: 794,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = 210;
  const pageHeightMm = 297;
  const marginMm = 10;
  const printableWidthMm = pageWidthMm - marginMm * 2;
  const printableHeightMm = pageHeightMm - marginMm * 2;

  const pxPerMm = canvas.width / printableWidthMm;
  const pageSliceHeightPx = Math.floor(printableHeightMm * pxPerMm);

  let renderedHeightPx = 0;
  let pageIndex = 0;

  while (renderedHeightPx < canvas.height) {
    const remainingPx = canvas.height - renderedHeightPx;
    const currentSliceHeightPx = Math.min(pageSliceHeightPx, remainingPx);

    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = canvas.width;
    pageCanvas.height = currentSliceHeightPx;

    const ctx = pageCanvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to initialize canvas context for PDF export.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
    ctx.drawImage(
      canvas,
      0,
      renderedHeightPx,
      canvas.width,
      currentSliceHeightPx,
      0,
      0,
      canvas.width,
      currentSliceHeightPx
    );

    const sliceImgData = pageCanvas.toDataURL('image/jpeg', 0.96);
    const sliceHeightMm = currentSliceHeightPx / pxPerMm;

    if (pageIndex > 0) {
      pdf.addPage();
    }

    pdf.addImage(
      sliceImgData,
      'JPEG',
      marginMm,
      marginMm,
      printableWidthMm,
      sliceHeightMm,
      undefined,
      'FAST'
    );

    renderedHeightPx += currentSliceHeightPx;
    pageIndex += 1;
  }

  const pdfBlob = pdf.output('blob');
  const fileName = buildExportFileName(data, 'pdf');

  return deliverGeneratedFile({
    blob: pdfBlob,
    fileName,
    mimeType: 'application/pdf',
    formatLabel: 'PDF',
  });
}
