import { Component, Inject, OnDestroy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export interface PdfViewerDialogData {
  pdf_base64: string;
  titulo_documento?: string;
}

const DEFAULT_DOCUMENT_TITLE = 'Comprobante';
const PDF_MIME_TYPE = 'application/pdf';
const SPINNER_DURATION_MS = 1500;
const BLOB_REVOKE_DELAY_MS = 60000;

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-viewer.html',
  styleUrls: ['./pdf-viewer.scss'],
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule]
})
export class PdfViewerComponent implements OnDestroy {
  readonly titulo_documento: string;
  readonly nombre_archivo: string;
  readonly isIOS: boolean;
  readonly isMobileOrTablet: boolean;

  pdfSafeUrl: SafeResourceUrl | null = null;
  pdfError = false;
  descargando = false;

  private pdfBlob: Blob | null = null;
  private blobUrl: string | null = null;
  private spinnerTimeoutId: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly dialogRef: MatDialogRef<PdfViewerComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly data: PdfViewerDialogData,
    private readonly sanitizer: DomSanitizer
  ) {
    this.titulo_documento = this.data?.titulo_documento?.trim() || DEFAULT_DOCUMENT_TITLE;
    this.nombre_archivo = this.construirNombreArchivo(this.titulo_documento);
    this.isIOS = this.detectarIOS();
    this.isMobileOrTablet = this.detectarMovilOTablet();
    this.inicializarPdf();
  }

  async descargarPdf(): Promise<void> {
    if (!this.blobUrl || !this.pdfBlob || this.descargando) {
      return;
    }

    this.mostrarEstadoDescargaTemporal();

    if (this.isIOS && await this.intentarCompartirEnIOS(this.pdfBlob, this.nombre_archivo, this.titulo_documento)) {
      return;
    }

    this.dispararDescargaArchivo(this.blobUrl, this.nombre_archivo);
  }

  close(): void {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    this.limpiarTemporizadorSpinner();
    this.liberarBlobUrl();
  }

  private inicializarPdf(): void {
    const pdfBlob = this.crearBlobDesdeBase64(this.data?.pdf_base64);
    if (!pdfBlob) {
      this.pdfError = true;
      return;
    }

    this.pdfBlob = pdfBlob;
    this.blobUrl = URL.createObjectURL(pdfBlob);
    this.pdfSafeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.blobUrl);
  }

  private crearBlobDesdeBase64(pdfBase64?: string): Blob | null {
    const rawBase64 = (pdfBase64 || '')
      .replace(/^data:application\/pdf;base64,/, '')
      .replace(/\s+/g, '');

    if (!rawBase64) {
      return null;
    }

    try {
      const bytes = Uint8Array.from(atob(rawBase64), char => char.charCodeAt(0));
      return new Blob([bytes], { type: PDF_MIME_TYPE });
    } catch {
      return null;
    }
  }

  private dispararDescargaArchivo(url: string, nombreArchivo: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', nombreArchivo);
    if (this.isIOS) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  private async intentarCompartirEnIOS(blob: Blob, nombreArchivo: string, titulo: string): Promise<boolean> {
    const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { canShare?: (data?: ShareData) => boolean }) : null;
    if (!nav || typeof nav.share !== 'function' || typeof File === 'undefined') {
      return false;
    }

    const file = new File([blob], nombreArchivo, { type: PDF_MIME_TYPE, lastModified: Date.now() });
    if (nav.canShare && !nav.canShare({ files: [file] })) {
      return false;
    }

    try {
      await nav.share({ files: [file], title: titulo });
      return true;
    } catch (err: unknown) {
      return err instanceof Error && err.name === 'AbortError';
    }
  }

  private mostrarEstadoDescargaTemporal(): void {
    this.limpiarTemporizadorSpinner();
    this.descargando = true;
    this.spinnerTimeoutId = setTimeout(() => {
      this.descargando = false;
      this.spinnerTimeoutId = null;
    }, SPINNER_DURATION_MS);
  }

  private limpiarTemporizadorSpinner(): void {
    if (this.spinnerTimeoutId !== null) {
      clearTimeout(this.spinnerTimeoutId);
      this.spinnerTimeoutId = null;
    }
  }

  private liberarBlobUrl(): void {
    if (!this.blobUrl) {
      return;
    }

    const urlToRevoke = this.blobUrl;
    this.blobUrl = null;
    setTimeout(() => URL.revokeObjectURL(urlToRevoke), BLOB_REVOKE_DELAY_MS);
  }

  private construirNombreArchivo(titulo: string): string {
    const base = titulo
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_\-\s]/g, '')
      .trim()
      .replace(/\s+/g, '_');

    return `${base || DEFAULT_DOCUMENT_TITLE}.pdf`;
  }

  private detectarIOS(): boolean {
    if (typeof navigator === 'undefined') {
      return false;
    }

    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  private detectarMovilOTablet(): boolean {
    if (this.isIOS) {
      return true;
    }
    if (typeof navigator === 'undefined') {
      return false;
    }

    const ua = navigator.userAgent || '';
    return /Android|webOS|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i.test(ua);
  }
}
