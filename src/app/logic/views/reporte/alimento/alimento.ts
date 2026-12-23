import { Component, AfterViewInit, ViewChild, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import moment from 'moment';

// MODELS
import { ReporteAlimentoModel, ReporteAlimentoResumen, ReporteAlimentoResponse } from '../../../models/reporte_alimento.model';
import { HabitacionModel } from '../../../models/habitacion.model';

// SERVICES
import { ReporteService } from '../../../services/reporte.service';
import { HabitacionService } from '../../../services/habitacion.service';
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
  selector: 'app-reporte-alimento',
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
  templateUrl: './alimento.html',
  styleUrl: './alimento.scss',
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }],
})
export class ReporteAlimentoComponent implements AfterViewInit {
  reporteAlimento = signal<ReporteAlimentoModel[]>([]);
  textoFiltro = signal<string>('');
  resumen = signal<ReporteAlimentoResumen>({
    total_reservas: 0,
    total_habitaciones: 0,
    total_adultos: 0,
    total_ninios: 0,
    total_personas: 0
  });

  totalesVisibles = computed<ReporteAlimentoResumen>(() => {
    const q = this.textoFiltro().trim().toLowerCase();
    const lista = this.reporteAlimento();
    if (!q) {
      return this.resumen();
    }
    const filtrados = lista.filter(d => this.matchesFilter(d, q));
    let adultos = 0;
    let ninios = 0;
    let personas = 0;
    let habitaciones = 0;
    for (const r of filtrados) {
      adultos += Number(r.cantidad_adulto || 0);
      ninios += Number(r.cantidad_ninio || 0);
      personas += Number(r.cantidad_personas ?? r.total_alimentos ?? 0);
      habitaciones += Number(r.cantidad_habitaciones || 1);
    }
    return {
      total_reservas: filtrados.length,
      total_habitaciones: habitaciones,
      total_adultos: adultos,
      total_ninios: ninios,
      total_personas: personas
    };
  });

  habitaciones: HabitacionModel[] = [];
  fecha: Date = new Date();
  tipo_servicio: any = null;
  habitacion_id: any = null;
  filtroActivo: 'hoy' | 'manana' | 'personalizado' = 'hoy';

  dialogRef: any;
  pdf_base64: String = '';
  titulo_documento: string = '';

  displayedColumns: string[] = [
    'nro_reserva',
    'habitacion',
    'tipo_servicio',
    'cliente',
    'fecha_ingreso',
    'fecha_salida',
    'estado',
    'cantidad_adulto',
    'cantidad_ninio',
    'cantidad_personas'
  ];

  dataSource = new MatTableDataSource<ReporteAlimentoModel>([]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  readonly dialog = inject(MatDialog);
  readonly router = inject(Router);

  volverCalendario() {
    this.router.navigate(['/timeline']);
  }

  constructor(
    private reporteService: ReporteService,
    private habitacionService: HabitacionService
  ) {
    this.cargarHabitaciones();
    this.cargarDatos();

    effect(() => {
      this.dataSource = new MatTableDataSource<ReporteAlimentoModel>(this.reporteAlimento());
      this.dataSource.paginator = this.paginator;
      this.dataSource.filterPredicate = (data: ReporteAlimentoModel, filter: string) =>
        this.matchesFilter(data, filter);
      const q = this.textoFiltro().trim().toLowerCase();
      if (q) {
        this.dataSource.filter = q;
      }
    });
  }

  private matchesFilter(data: ReporteAlimentoModel, filter: string): boolean {
    const str = `${data.nro_reserva} ${data.correlativo} ${data.habitacion} ${data.tipo_servicio} ${data.cliente} ${data.grupo_nombre || ''} ${data.estado} ${data.nro_documento || ''}`.toLowerCase();
    return str.includes(filter);
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  cargarHabitaciones() {
    this.habitacionService.listar().subscribe({
      next: (res) => {
        this.habitaciones = res || [];
      }
    });
  }

  private clasificarTipoHabitacion(hab: HabitacionModel): 'HABITACION' | 'FULL_DAY' | 'CAMPING' {
    const tipo = (hab.tipo_habitacion || '').toUpperCase();
    const desc = (hab.descripcion || '').toUpperCase();
    if (tipo.includes('FULL') || desc.includes('FULL')) return 'FULL_DAY';
    if (tipo.includes('CAMP') || desc.includes('CAMP')) return 'CAMPING';
    return 'HABITACION';
  }

  get habitacionesFiltradas(): HabitacionModel[] {
    if (!this.tipo_servicio) {
      return this.habitaciones;
    }
    return this.habitaciones.filter(h => this.clasificarTipoHabitacion(h) === this.tipo_servicio);
  }

  getHabitacionOptionLabel(hab: HabitacionModel): string {
    const tipo = this.clasificarTipoHabitacion(hab);
    if (tipo === 'CAMPING') {
      return hab.nro_habitacion ? `Camping #${hab.nro_habitacion}` : hab.descripcion;
    }
    if (tipo === 'FULL_DAY') {
      return hab.nro_habitacion ? `Full Day #${hab.nro_habitacion}` : hab.descripcion;
    }
    return hab.nro_habitacion ? `Hab. ${hab.nro_habitacion} - ${hab.descripcion}` : hab.descripcion;
  }

  onTipoServicioChange() {
    if (this.habitacion_id && this.tipo_servicio) {
      const habSel = this.habitaciones.find(h => Number(h.id) === Number(this.habitacion_id));
      if (habSel && this.clasificarTipoHabitacion(habSel) !== this.tipo_servicio) {
        this.habitacion_id = null;
      }
    }
    this.cargarDatos();
  }

  setFiltro(tipo: 'hoy' | 'manana') {
    this.filtroActivo = tipo;
    if (tipo === 'hoy') {
      this.fecha = moment().startOf('day').toDate();
    } else if (tipo === 'manana') {
      this.fecha = moment().add(1, 'day').startOf('day').toDate();
    }

    this.cargarDatos();
  }

  onFechaChange() {
    const fechaSel = moment(this.fecha).startOf('day');
    const hoy = moment().startOf('day');
    const manana = moment().add(1, 'day').startOf('day');

    if (fechaSel.isSame(hoy, 'day')) {
      this.filtroActivo = 'hoy';
    } else if (fechaSel.isSame(manana, 'day')) {
      this.filtroActivo = 'manana';
    } else {
      this.filtroActivo = 'personalizado';
    }

    this.cargarDatos();
  }

  cargarDatos() {
    const fechaStr = moment(this.fecha).format('YYYY-MM-DD');

    this.reporteService.list_alimento(fechaStr, fechaStr, this.habitacion_id, this.tipo_servicio).subscribe({
      next: (res) => {
        if (res && res.dato) {
          const data: ReporteAlimentoResponse = JSON.parse(res.dato);
          this.reporteAlimento.set(data.reservas || []);
          this.resumen.set(data.resumen || {
            total_reservas: 0,
            total_habitaciones: 0,
            total_adultos: 0,
            total_ninios: 0,
            total_personas: 0
          });
        } else {
          this.reporteAlimento.set([]);
          this.resumen.set({
            total_reservas: 0,
            total_habitaciones: 0,
            total_adultos: 0,
            total_ninios: 0,
            total_personas: 0
          });
        }
      },
      error: () => {
        this.reporteAlimento.set([]);
        this.resumen.set({
          total_reservas: 0,
          total_habitaciones: 0,
          total_adultos: 0,
          total_ninios: 0,
          total_personas: 0
        });
      }
    });
  }

  mostrarVisorPdf(enterAnimationDuration: string, exitAnimationDuration: string) {
    const fechaStr = moment(this.fecha).format('YYYY-MM-DD');

    this.reporteService.exportar_list_alimento(fechaStr, fechaStr, this.habitacion_id, this.tipo_servicio).subscribe({
      next: (res: any) => {
        this.pdf_base64 = res;
        this.titulo_documento = 'Reporte de Alimentos';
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

    this.reporteService.exportar_alimento_excel(fechaStr, fechaStr, this.habitacion_id, this.tipo_servicio).subscribe({
      next: (res) => {
        const nombreArchivo = `reporte_alimentos_${fechaStr}.xlsx`;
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
    const q = (textoBusqueda || '').trim().toLowerCase();
    this.textoFiltro.set(q);
    this.dataSource.filter = q;
  }

  getEstadoClass(estado: string): string {
    const est = (estado || '').toLowerCase();
    if (est.includes('confir') || est.includes('reserv')) return 'badge-confirmada';
    if (est.includes('check in') || est.includes('checkin') || est.includes('ingres') || est.includes('hosped')) return 'badge-checkin';
    if (est.includes('salid') || est.includes('out')) return 'badge-checkout';
    return 'badge-default';
  }
}
