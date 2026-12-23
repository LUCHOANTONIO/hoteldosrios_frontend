import { Component, AfterViewInit, ViewChild, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import moment from 'moment';

// MODELS
import {
  ReporteTransporteModel,
  ReporteTransporteBusRow,
  ReporteTransporteResumen,
  ReporteTransporteResponse
} from '../../../models/reporte_transporte.model';

// SERVICES
import { ReporteService } from '../../../services/reporte.service';
import { SpanishPaginatorIntl } from '../../../../base/utils/spanish-paginator-intl';

// MATERIAL DESIGN
import { MatCardModule } from '@angular/material/card';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';

// COMPONENT
import { PdfViewerComponent } from '../../../shared/views/pdf-viewer/pdf-viewer';

@Component({
  selector: 'app-reporte-transporte',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatTooltipModule
  ],
  templateUrl: './transporte.html',
  styleUrl: './transporte.scss',
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }],
})
export class ReporteTransporteComponent implements AfterViewInit {
  busesReporte = signal<ReporteTransporteBusRow[]>([]);
  resumen = signal<ReporteTransporteResumen>({
    total_buses: 0,
    total_reservas: 0,
    total_adultos: 0,
    total_ninios: 0,
    total_personas: 0,
    total_capacidad: 0,
    total_disponible: 0,
    porcentaje_ocupacion: 0
  });

  fecha: Date = new Date();
  tipo_servicio: any = null;
  textoFiltroActual: string = '';
  expandedKeys = new Set<string>();

  dialogRef: any;
  pdf_base64: String = '';
  titulo_documento: string = '';

  displayedColumns: string[] = [
    'expand',
    'fecha',
    'bus_descripcion',
    'cantidad_ocupados',
    'capacidad',
    'disponible',
    'porcentaje_ocupacion'
  ];

  dataSource = new MatTableDataSource<ReporteTransporteBusRow>([]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  readonly dialog = inject(MatDialog);
  readonly router = inject(Router);

  volverCalendario() {
    this.router.navigate(['/timeline']);
  }

  constructor(private reporteService: ReporteService) {
    this.cargarDatos();

    effect(() => {
      this.dataSource = new MatTableDataSource<ReporteTransporteBusRow>(this.busesReporte());
      this.dataSource.paginator = this.paginator;
      this.dataSource.filterPredicate = (row: ReporteTransporteBusRow, filter: string) => {
        const busStr = `${row.fecha} ${row.bus_descripcion} ${row.estado_cupo}`.toLowerCase();
        if (busStr.includes(filter)) {
          return true;
        }
        return (row.pasajeros || []).some(p => {
          const pStr = `${p.nro_reserva} ${p.correlativo} ${p.cliente} ${p.grupo_nombre} ${p.nro_documento} ${p.telefono} ${p.tipo_servicio} ${p.habitacion}`.toLowerCase();
          return pStr.includes(filter);
        });
      };
      if (this.textoFiltroActual) {
        this.dataSource.filter = this.textoFiltroActual;
      }
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  cargarDatos() {
    const fechaStr = moment(this.fecha).format('YYYY-MM-DD');

    this.reporteService.list_transporte(fechaStr, fechaStr, this.tipo_servicio).subscribe({
      next: (res) => {
        this.expandedKeys.clear();
        if (res && res.dato) {
          const data: ReporteTransporteResponse = JSON.parse(res.dato);
          const buses = data.buses || [];
          this.busesReporte.set(buses);
          this.resumen.set(data.resumen || {
            total_buses: 0,
            total_reservas: 0,
            total_adultos: 0,
            total_ninios: 0,
            total_personas: 0,
            total_capacidad: 0,
            total_disponible: 0,
            porcentaje_ocupacion: 0
          });
        } else {
          this.busesReporte.set([]);
          this.resumen.set({
            total_buses: 0,
            total_reservas: 0,
            total_adultos: 0,
            total_ninios: 0,
            total_personas: 0,
            total_capacidad: 0,
            total_disponible: 0,
            porcentaje_ocupacion: 0
          });
        }
      },
      error: () => {
        this.busesReporte.set([]);
      }
    });
  }

  toggleExpand(row: ReporteTransporteBusRow, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    if (!row || !row.pasajeros || row.pasajeros.length === 0) {
      return;
    }
    if (this.expandedKeys.has(row.row_key)) {
      this.expandedKeys.delete(row.row_key);
    } else {
      this.expandedKeys.add(row.row_key);
    }
  }

  isExpanded(row: ReporteTransporteBusRow): boolean {
    return !!row && this.expandedKeys.has(row.row_key);
  }

  getPasajerosFiltrados(row: ReporteTransporteBusRow): ReporteTransporteModel[] {
    if (!row || !row.pasajeros) return [];
    const term = this.textoFiltroActual;
    if (!term) return row.pasajeros;

    const busMatchesDirectly = `${row.fecha} ${row.bus_descripcion}`.toLowerCase().includes(term);
    if (busMatchesDirectly) {
      return row.pasajeros;
    }
    return row.pasajeros.filter(p => {
      const pStr = `${p.nro_reserva} ${p.correlativo} ${p.cliente} ${p.grupo_nombre} ${p.nro_documento} ${p.telefono} ${p.tipo_servicio} ${p.habitacion}`.toLowerCase();
      return pStr.includes(term);
    });
  }

  getEstadoCupoClass(estado: string): string {
    const st = (estado || '').toUpperCase();
    if (st === 'LLENO') return 'cupo-lleno';
    if (st.includes('ALTA')) return 'cupo-alta';
    if (st.includes('DISPONIBILIDAD')) return 'cupo-disponible';
    return 'cupo-libre';
  }

  getBarClass(porcentaje: number): string {
    if (porcentaje >= 100) return 'bar-danger';
    if (porcentaje >= 75) return 'bar-warning';
    if (porcentaje > 0) return 'bar-primary';
    return 'bar-empty';
  }

  getServicioBadgeClass(tipoKey: string): string {
    if (tipoKey === 'FULL_DAY') return 'srv-fullday';
    if (tipoKey === 'CAMPING') return 'srv-camping';
    return 'srv-habitacion';
  }

  getEstadoReservaClass(estado: string): string {
    const st = (estado || '').toLowerCase();
    if (st.includes('check in') || st.includes('checkin')) return 'est-checkin';
    if (st.includes('check out') || st.includes('checkout')) return 'est-checkout';
    return 'est-reserva';
  }

  mostrarVisorPdf(enterAnimationDuration: string, exitAnimationDuration: string) {
    const fechaStr = moment(this.fecha).format('YYYY-MM-DD');

    this.reporteService.exportar_list_transporte(fechaStr, fechaStr, this.tipo_servicio).subscribe({
      next: (res: any) => {
        this.pdf_base64 = res;
        this.titulo_documento = 'Reporte de Transporte';
        this.dialogRef = this.dialog.open(PdfViewerComponent, {
          width: '80vw',
          maxWidth: '95vw',
          height: '85vh',
          enterAnimationDuration,
          exitAnimationDuration,
          data: { pdf_base64: this.pdf_base64, titulo_documento: this.titulo_documento },
          disableClose: true,
        });
      }
    });
  }

  exportarExcel() {
    const fechaStr = moment(this.fecha).format('YYYY-MM-DD');

    this.reporteService.exportar_transporte_excel(fechaStr, fechaStr, this.tipo_servicio).subscribe({
      next: (res) => {
        const nombreArchivo = `reporte_transporte_${fechaStr}.xlsx`;
        const byteCharacters = atob(res);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = nombreArchivo;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    });
  }

  busqueda(textoBusqueda: string) {
    const term = (textoBusqueda || '').trim().toLowerCase();
    this.textoFiltroActual = term;
    this.dataSource.filter = term;

    if (term) {
      (this.busesReporte() || []).forEach(row => {
        const matchPassenger = (row.pasajeros || []).some(p => {
          const pStr = `${p.nro_reserva} ${p.correlativo} ${p.cliente} ${p.grupo_nombre} ${p.nro_documento} ${p.telefono} ${p.tipo_servicio} ${p.habitacion}`.toLowerCase();
          return pStr.includes(term);
        });
        if (matchPassenger) {
          this.expandedKeys.add(row.row_key);
        }
      });
    }
  }
}
