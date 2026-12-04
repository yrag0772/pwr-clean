export interface GeneratedFile {
  blob: Blob;
  fileName: string;
  mimeType: string;
  formatLabel: 'PDF' | 'Word';
}

export type DeliveryOutcome =
  | { status: 'downloaded' }
  | { status: 'shared' }
  | { status: 'cancelled' }
  | { status: 'needs_mobile_action'; file: GeneratedFile };

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isTouchMac =
    navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return /Android|iPhone|iPad|iPod|Mobile|Line/i.test(ua) || isTouchMac;
}

export function canUseNativeFileShare(generated: GeneratedFile): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }
  if (typeof File === 'undefined') return false;
  try {
    const file = new File([generated.blob], generated.fileName, {
      type: generated.mimeType,
    });
    return typeof navigator.canShare === 'function'
      ? navigator.canShare({ files: [file] })
      : false;
  } catch {
    return false;
  }
}

/**
 * Triggers a browser file download. On mobile browsers, using
 * application/octet-stream prevents iOS Safari from hijacking the tab
 * to open an inline PDF preview with no download button.
 */
export function triggerDirectDownload(
  generated: GeneratedFile,
  forceAttachment = false
): void {
  const downloadBlob = forceAttachment
    ? new Blob([generated.blob], { type: 'application/octet-stream' })
    : generated.blob;

  const url = URL.createObjectURL(downloadBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = generated.fileName;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Invokes the native mobile Share Sheet (Save to Files, LINE, AirDrop, etc.).
 * Must be invoked within an active user gesture on iOS Safari.
 */
export async function shareGeneratedFile(
  generated: GeneratedFile
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (!canUseNativeFileShare(generated)) {
    return 'unsupported';
  }

  try {
    const file = new File([generated.blob], generated.fileName, {
      type: generated.mimeType,
    });
    await navigator.share({
      files: [file],
      title: generated.fileName,
    });
    return 'shared';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

/**
 * Delivers a generated file smoothly across desktop and mobile browsers.
 * - Desktop: immediate direct download.
 * - Mobile: attempts native share first; if gesture expired during async PDF
 *   generation or share isn't available, returns `needs_mobile_action` so the
 *   UI can present an instant zero-latency Save/Share sheet.
 */
export async function deliverGeneratedFile(
  generated: GeneratedFile
): Promise<DeliveryOutcome> {
  if (!isMobileDevice()) {
    triggerDirectDownload(generated, false);
    return { status: 'downloaded' };
  }

  if (canUseNativeFileShare(generated)) {
    const result = await shareGeneratedFile(generated);
    if (result === 'shared') return { status: 'shared' };
    if (result === 'cancelled') return { status: 'cancelled' };
  }

  // Gesture may have expired during async canvas rendering on iOS Safari,
  // or browser is an embedded mobile webview: hand back to UI sheet so the
  // user gets a fresh tap gesture for native Save/Share or forced download.
  return { status: 'needs_mobile_action', file: generated };
}
