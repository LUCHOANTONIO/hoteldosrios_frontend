import { AfterViewInit, Component, Inject, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { forkJoin } from 'rxjs';

import { SpanishPaginatorIntl } from '../../../../base/utils/spanish-paginator-intl';
import { BotonGuardarDirective } from '../../../../base/shared/directives/boton-guardar.directive';
import { AlertService } from '../../../../base/services/local/alert.service';
import { PdfViewerComponent } from '../../../shared/views/pdf-viewer/pdf-viewer';
import { AlmacenService } from '../../../services/almacen.service';
import { AlmacenSeleccionarProductoModalComponent } from '../compras/almacen-compras';
import {
  InvConsolidadoItemModel,
  InvKardexRowModel,
  InvProductoModel
} from '../../../models/almacen.model';

// ============================================================================
// DIALOG FORM: SALIDA / AJUSTE DE INVENTARIO
// ============================================================================
@Component({
  selector: 'app-almacen-movimiento-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    MatProgressSpinnerModule,
    BotonGuardarDirective,
    CdkDrag,
    CdkDragHandle
  ],
  template: `
    <form autocomplete="off" (ngSubmit)="submit(f)" #f="ngForm">
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        MOVIMIENTO DE INVENTARIO
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color:white">close</mat-icon>
        </button>
      </h1>

      <mat-dialog-content class="mat-typography row row-cols-1 row-cols-md-2 px-0 pt-2">
        <mat-form-field class="col">
          <mat-label>Producto</mat-label>
          <mat-select [(ngModel)]="movimiento.producto_id" name="producto_id" (selectionChange)="onProductoChange($event.value)" required>
            @for (x of productos; track x.producto_id) {
              <mat-option [value]="x.producto_id">[{{ x.sku }}] {{ x.nombre }} (Stock: {{ x.stock_actual }})</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field class="col">
          <mat-label>Tipo de Movimiento</mat-label>
          <mat-select [(ngModel)]="movimiento.tipo_movimiento" name="tipo_movimiento" required>
            <mat-option value="SALIDA_CONSUMO">Salida por Consumo (LIFO)</mat-option>
            <mat-option value="SALIDA_AJUSTE">Salida por Ajuste / Merma (LIFO)</mat-option>
            <mat-option value="ENTRADA_AJUSTE">Entrada por Ajuste Positivo</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field class="col">
          <mat-label>Cantidad</mat-label>
          <input type="number" step="0.001" matInput [(ngModel)]="movimiento.cantidad" name="cantidad" required />
        </mat-form-field>

        @if (movimiento.tipo_movimiento === 'ENTRADA_AJUSTE') {
          <mat-form-field class="col">
            <mat-label>Costo Unitario (Bs.)</mat-label>
            <input type="number" step="0.01" matInput [(ngModel)]="movimiento.costo_unitario" name="costo_unitario" required />
          </mat-form-field>
        } @else {
          <mat-form-field class="col">
            <mat-label>Costo Aplicado</mat-label>
            <input matInput value="Automático (último costo)" disabled />
          </mat-form-field>
        }

        <mat-form-field class="col">
          <mat-label>Detalle / Observación</mat-label>
          <input matInput [(ngModel)]="movimiento.observacion" name="observacion" required />
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions class="d-flex justify-content-around bg-light">
        <button mat-raised-button mat-dialog-close type="button" class="bg-primary text-white">Cancelar</button>
        <button mat-raised-button type="submit" class="bg-success text-black" appBotonGuardar [form]="f">
          <mat-icon class="d-none"><mat-spinner diameter="18"></mat-spinner></mat-icon>Guardar
        </button>
      </mat-dialog-actions>
    </form>
  `
})
export class AlmacenMovimientoFormComponent {
  @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective;
  productos: InvConsolidadoItemModel[] = [];
  movimiento = {
    producto_id: 0,
    tipo_movimiento: 'SALIDA_CONSUMO' as 'SALIDA_CONSUMO' | 'SALIDA_AJUSTE' | 'ENTRADA_AJUSTE',
    cantidad: 1,
    costo_unitario: 0,
    observacion: ''
  };

  constructor(
    public dialogRef: MatDialogRef<AlmacenMovimientoFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { productos: InvConsolidadoItemModel[] },
    private almacenService: AlmacenService,
    private alertService: AlertService
  ) {
    this.productos = data.productos || [];
    const sel = this.productos[0];
    if (sel) {
      this.movimiento.producto_id = sel.producto_id;
      this.movimiento.costo_unitario = Number(sel.ultimo_costo || 0);
    }
  }

  onProductoChange(prodId: number): void {
    const sel = this.productos.find(p => p.producto_id === Number(prodId));
    if (sel) {
      this.movimiento.costo_unitario = Number(sel.ultimo_costo || 0);
    }
  }

  submit(f: NgForm): void {
    if (!f.valid || !this.movimiento.producto_id || this.movimiento.cantidad <= 0) {
      this.alertService.show('Debe llenar los campos obligatorios', { duration: 3000, type: 'info' });
      return;
    }
    this.botonGuardarDirectiva.deshabilitarFormBoton();
    this.almacenService.registrarMovimiento(this.movimiento).subscribe({
      next: res => {
        if (res.correcto) {
          this.dialogRef.close(res);
        } else {
          this.botonGuardarDirectiva.habilitarFormBoton();
          this.alertService.show(res.mensaje || 'Error al registrar movimiento', { duration: 4000, type: 'info' });
        }
      },
      error: () => {
        this.botonGuardarDirectiva.habilitarFormBoton();
        this.alertService.show('Error al registrar movimiento', { duration: 4000, type: 'error' });
      }
    });
  }
}

// ============================================================================
// VISTA PRINCIPAL: KARDEX DE INVENTARIO
// ============================================================================
@Component({
  selector: 'app-almacen-kardex',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatIconModule,
    MatPaginatorModule,
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatCardModule,
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './almacen-kardex.html',
  styleUrl: './almacen-kardex.scss',
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }]
})
export class AlmacenKardexComponent implements AfterViewInit {
  readonly dialog = inject(MatDialog);
  kardexList: InvKardexRowModel[] = [];
  productos: InvProductoModel[] = [];
  productoSeleccionadoId: number | null = null;
  productoSeleccionadoTexto = '';
  cargandoFiltro = false;
  cargandoPdf = false;
  cargandoExcel = false;

  displayedColumns: string[] = [
    'codigo',
    'fecha',
    'nro_compra',
    'categoria',
    'producto',
    'detalle',
    'fecha_vencimiento',
    'costo_unitario',
    'cantidad_entrada',
    'cantidad_salida',
    'saldo_cantidad',
    'valor_entrada',
    'valor_salida',
    'saldo_valorizado'
  ];
  dataSource: MatTableDataSource<InvKardexRowModel> = new MatTableDataSource<InvKardexRowModel>([]);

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
    this.almacenService.listarProductos().subscribe({
      next: productos => {
        this.productos = productos || [];
        this.actualizarDataSource([]);
      },
      error: () => {
        this.alertService.show('Error al cargar los productos', { duration: 3500, type: 'error' });
      }
    });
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
    this.productoSeleccionadoTexto = '';
    this.actualizarDataSource([]);
  }

  filtrarPorProducto(): void {
    if (!this.productoSeleccionadoId) {
      this.actualizarDataSource([]);
      this.alertService.show('Seleccione un producto para consultar el Kardex', { duration: 3000, type: 'info' });
      return;
    }
    if (this.cargandoFiltro) return;
    this.cargandoFiltro = true;
    this.almacenService.listarKardex(this.productoSeleccionadoId).subscribe({
      next: lista => {
        this.cargandoFiltro = false;
        this.actualizarDataSource(lista || []);
      },
      error: () => {
        this.cargandoFiltro = false;
        this.alertService.show('Error al filtrar el Kardex', { duration: 3500, type: 'error' });
      }
    });
  }

  actualizarDataSource(lista: InvKardexRowModel[]): void {
    const ordenada = [...(lista || [])].sort((a, b) => {
      const fa = a.fecha ? new Date(a.fecha.replace(' ', 'T')).getTime() : 0;
      const fb = b.fecha ? new Date(b.fecha.replace(' ', 'T')).getTime() : 0;
      return fb - fa || (b.id || 0) - (a.id || 0);
    });
    this.kardexList = ordenada;
    this.dataSource = new MatTableDataSource<InvKardexRowModel>(ordenada);
    this.dataSource.paginator = this.paginator;
  }

  mostrarVisorPdf(): void {
    if (this.cargandoPdf) return;
    this.cargandoPdf = true;
    this.almacenService.exportarKardexPdf(this.productoSeleccionadoId).subscribe({
      next: (pdfBase64: string) => {
        this.cargandoPdf = false;
        if (pdfBase64) {
          const prod = this.productos.find(p => Number(p.id) === Number(this.productoSeleccionadoId));
          const titulo = prod ? `Kardex: [${prod.sku}] ${prod.nombre}` : 'Reporte General de Kardex';
          this.dialog.open(PdfViewerComponent, {
            width: '92vw',
            maxWidth: '1250px',
            height: '90vh',
            panelClass: 'pdf-viewer-dialog',
            data: {
              pdf_base64: pdfBase64,
              titulo_documento: titulo
            }
          });
        } else {
          this.alertService.show('No se pudo generar el reporte PDF de Kardex', { duration: 3000, type: 'warning' });
        }
      },
      error: () => {
        this.cargandoPdf = false;
        this.alertService.show('Error al generar el PDF de Kardex', { duration: 3500, type: 'error' });
      }
    });
  }

  exportarKardexExcel(): void {
    if (this.cargandoExcel) return;
    this.cargandoExcel = true;
    this.almacenService.exportarKardexExcel(this.productoSeleccionadoId).subscribe({
      next: (excelBase64: string) => {
        this.cargandoExcel = false;
        if (!excelBase64) {
          this.alertService.show('No se pudo generar el archivo Excel', { duration: 3000, type: 'warning' });
          return;
        }
        const prod = this.productos.find(p => Number(p.id) === Number(this.productoSeleccionadoId));
        const nombreArchivo = prod ? `kardex_${prod.sku}.xlsx` : 'reporte_kardex.xlsx';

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
        this.alertService.show('Error al exportar el Kardex a Excel', { duration: 3500, type: 'error' });
      }
    });
  }

  busqueda(textoBusqueda: string): void {
    this.dataSource.filter = (textoBusqueda || '').trim().toLowerCase();
  }
}
