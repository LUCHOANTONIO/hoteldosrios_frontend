import { AfterViewInit, Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';

import { SpanishPaginatorIntl } from '../../../../base/utils/spanish-paginator-intl';
import { AlertService } from '../../../../base/services/local/alert.service';
import { PdfViewerComponent } from '../../../shared/views/pdf-viewer/pdf-viewer';
import { AlmacenService } from '../../../services/almacen.service';
import { AlmacenSeleccionarProductoModalComponent } from '../compras/almacen-compras';
import { InvConsolidadoItemModel, InvProductoModel } from '../../../models/almacen.model';

@Component({
  selector: 'app-almacen-inventario',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatIconModule,
    MatPaginatorModule,
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './almacen-inventario.html',
  styleUrl: './almacen-inventario.scss',
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }]
})
export class AlmacenInventarioComponent implements AfterViewInit {
  readonly dialog = inject(MatDialog);
  items: InvConsolidadoItemModel[] = [];
  productos: InvProductoModel[] = [];
  productoSeleccionadoId: number | null = null;
  productoSeleccionadoTexto = 'Todos los productos';
  cargandoFiltro = false;
  cargandoPdf = false;
  cargandoExcel = false;

  displayedColumns: string[] = [
    'sku',
    'categoria_nombre',
    'nombre',
    'ultimo_costo',
    'stock_actual'
  ];
  dataSource: MatTableDataSource<InvConsolidadoItemModel> = new MatTableDataSource<InvConsolidadoItemModel>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private almacenService: AlmacenService,
    private alertService: AlertService
  ) {
    this.cargarDatos();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  cargarDatos(): void {
    forkJoin({
      inventario: this.almacenService.listarInventario(null, false, this.productoSeleccionadoId),
      productos: this.almacenService.listarProductos()
    }).subscribe({
      next: res => {
        this.productos = res.productos || [];
        this.actualizarDataSource(res.inventario?.items || []);
      },
      error: () => {
        this.alertService.show('Error al cargar el inventario', { duration: 3500, type: 'error' });
      }
    });
  }

  private actualizarDataSource(lista: InvConsolidadoItemModel[]): void {
    this.items = lista;
    this.dataSource = new MatTableDataSource<InvConsolidadoItemModel>(this.items);
    this.dataSource.paginator = this.paginator;
  }

  abrirSelectorProducto(): void {
    const selRef = this.dialog.open(AlmacenSeleccionarProductoModalComponent, {
      data: {
        productos: this.productos,
        productoActualId: this.productoSeleccionadoId
      },
      width: '98vw',
      maxWidth: '900px'
    });

    selRef.afterClosed().subscribe((prod: InvProductoModel | undefined) => {
      if (prod?.id) {
        this.productoSeleccionadoId = prod.id;
        this.productoSeleccionadoTexto = `[${prod.sku}] ${prod.nombre}`;
        this.filtrarPorProducto();
      }
    });
  }

  limpiarProducto(): void {
    this.productoSeleccionadoId = null;
    this.productoSeleccionadoTexto = 'Todos los productos';
    this.filtrarPorProducto();
  }

  filtrarPorProducto(): void {
    if (this.cargandoFiltro) return;
    this.cargandoFiltro = true;
    this.almacenService.listarInventario(null, false, this.productoSeleccionadoId).subscribe({
      next: res => {
        this.cargandoFiltro = false;
        this.actualizarDataSource(res.items || []);
      },
      error: () => {
        this.cargandoFiltro = false;
        this.alertService.show('Error al filtrar el inventario', { duration: 3500, type: 'error' });
      }
    });
  }

  mostrarVisorPdf(): void {
    if (this.cargandoPdf) return;
    this.cargandoPdf = true;
    this.almacenService.exportarInventarioPdf(this.productoSeleccionadoId).subscribe({
      next: (pdfBase64: string) => {
        this.cargandoPdf = false;
        if (pdfBase64) {
          const prod = this.productos.find(p => Number(p.id) === Number(this.productoSeleccionadoId));
          const titulo = prod ? `Inventario: [${prod.sku}] ${prod.nombre}` : 'Reporte de Inventario de Almacén';
          this.dialog.open(PdfViewerComponent, {
            width: '92vw',
            maxWidth: '1200px',
            height: '90vh',
            panelClass: 'pdf-viewer-dialog',
            data: {
              pdf_base64: pdfBase64,
              titulo_documento: titulo
            }
          });
        } else {
          this.alertService.show('No se pudo generar el reporte PDF de Inventario', { duration: 3000, type: 'warning' });
        }
      },
      error: () => {
        this.cargandoPdf = false;
        this.alertService.show('Error al generar el PDF de Inventario', { duration: 3500, type: 'error' });
      }
    });
  }

  exportarInventarioExcel(): void {
    if (this.cargandoExcel) return;
    this.cargandoExcel = true;
    this.almacenService.exportarInventarioExcel(this.productoSeleccionadoId).subscribe({
      next: (excelBase64: string) => {
        this.cargandoExcel = false;
        if (!excelBase64) {
          this.alertService.show('No se pudo generar el archivo Excel', { duration: 3000, type: 'warning' });
          return;
        }
        const prod = this.productos.find(p => Number(p.id) === Number(this.productoSeleccionadoId));
        const nombreArchivo = prod ? `inventario_${prod.sku}.xlsx` : 'reporte_inventario.xlsx';

        const byteCharacters = atob(excelBase64);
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
      },
      error: () => {
        this.cargandoExcel = false;
        this.alertService.show('Error al exportar el Inventario a Excel', { duration: 3500, type: 'error' });
      }
    });
  }

  busqueda(textoBusqueda: string): void {
    this.dataSource.filter = (textoBusqueda || '').trim().toLowerCase();
  }
}
