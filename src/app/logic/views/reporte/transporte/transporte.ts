import { Component, AfterViewInit, ViewChild, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import moment from 'moment';

// MODELS
import { ReporteTransporteModel, ReporteTransporteResumen, ReporteTransporteResponse } from '../../../models/reporte_transporte.model';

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
  reporteTransporte = signal<ReporteTransporteModel[]>([]);
  resumen = signal<ReporteTransporteResumen>({
    total_reservas: 0,
    total_adultos: 0,
    total_ninios: 0,
    total_personas: 0
  });

  fecha_ini: Date = new Date();
  fecha_fin: Date = new Date();
  tipo_servicio: any = null;
  filtroActivo: 'hoy' | 'manana' | 'semana' | 'personalizado' = 'hoy';

  dialogRef: any;
  pdf_base64: String = '';
  titulo_documento: string = '';

  displayedColumns: string[] = [
    'nro_reserva',
    'fecha',
    'tipo_servicio',
    'cliente',
    'nro_documento',
    'cantidad_adulto',
    'cantidad_ninio',
    'cantidad_personas'
  ];

  dataSource = new MatTableDataSource<ReporteTransporteModel>([]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  readonly dialog = inject(MatDialog);
  readonly router = inject(Router);

  volverCalendario() {
    this.router.navigate(['/timeline']);
  }

  constructor(private reporteService: ReporteService) {
    this.cargarDatos();

    effect(() => {
      this.dataSource = new MatTableDataSource<ReporteTransporteModel>(this.reporteTransporte());
      this.dataSource.paginator = this.paginator;
      this.dataSource.filterPredicate = (data: ReporteTransporteModel, filter: string) => {
        const str = `${data.nro_reserva} ${data.correlativo} ${data.fecha} ${data.tipo_servicio} ${data.cliente} ${data.nro_documento} ${data.cantidad_personas}`.toLowerCase();
        return str.includes(filter);
      };
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  setFiltro(tipo: 'hoy' | 'manana' | 'semana') {
    this.filtroActivo = tipo;
    const hoy = moment().startOf('day');

    if (tipo === 'hoy') {
      this.fecha_ini = hoy.toDate();
      this.fecha_fin = hoy.toDate();
    } else if (tipo === 'manana') {
      const manana = moment().add(1, 'day').startOf('day');
      this.fecha_ini = manana.toDate();
      this.fecha_fin = manana.toDate();
    } else if (tipo === 'semana') {
      this.fecha_ini = moment().startOf('week').toDate();
      this.fecha_fin = moment().endOf('week').toDate();
    }

    this.cargarDatos();
  }

  onRangoChange() {
    this.filtroActivo = 'personalizado';
  }

  cargarDatos() {
    const fechaIniStr = moment(this.fecha_ini).format('YYYY-MM-DD');
    const fechaFinStr = moment(this.fecha_fin).format('YYYY-MM-DD');

    this.reporteService.list_transporte(fechaIniStr, fechaFinStr, this.tipo_servicio).subscribe({
      next: (res) => {
        if (res && res.dato) {
          const data: ReporteTransporteResponse = JSON.parse(res.dato);
          this.reporteTransporte.set(data.reservas || []);
          this.resumen.set(data.resumen || {
            total_reservas: 0,
            total_adultos: 0,
            total_ninios: 0,
            total_personas: 0
          });
        } else {
          this.reporteTransporte.set([]);
          this.resumen.set({
            total_reservas: 0,
            total_adultos: 0,
            total_ninios: 0,
            total_personas: 0
          });
        }
      },
      error: () => {
        this.reporteTransporte.set([]);
      }
    });
  }

  mostrarVisorPdf(enterAnimationDuration: string, exitAnimationDuration: string) {
    const fechaIniStr = moment(this.fecha_ini).format('YYYY-MM-DD');
    const fechaFinStr = moment(this.fecha_fin).format('YYYY-MM-DD');

    this.reporteService.exportar_list_transporte(fechaIniStr, fechaFinStr, this.tipo_servicio).subscribe({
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
    const fechaIniStr = moment(this.fecha_ini).format('YYYY-MM-DD');
    const fechaFinStr = moment(this.fecha_fin).format('YYYY-MM-DD');

    this.reporteService.exportar_transporte_excel(fechaIniStr, fechaFinStr, this.tipo_servicio).subscribe({
      next: (res) => {
        const nombreArchivo = `reporte_transporte_${fechaIniStr}_al_${fechaFinStr}.xlsx`;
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
    this.dataSource.filter = (textoBusqueda || '').trim().toLowerCase();
  }
}
