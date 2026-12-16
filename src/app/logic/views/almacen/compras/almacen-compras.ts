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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { forkJoin } from 'rxjs';
import moment from 'moment';

import { SpanishPaginatorIntl } from '../../../../base/utils/spanish-paginator-intl';
import { ConfirmarEliminarComponent } from '../../../../base/shared/views/confirmar-eliminar/confirmar-eliminar';
import { PdfViewerComponent } from '../../../shared/views/pdf-viewer/pdf-viewer';
import { BotonGuardarDirective } from '../../../../base/shared/directives/boton-guardar.directive';
import { PreventEnterSubmitDirective } from '../../../../base/shared/directives/prevent-enter-submit.directive';
import { AlertService } from '../../../../base/services/local/alert.service';
import { AlmacenService } from '../../../services/almacen.service';
import { FormaPagoService } from '../../../services/forma_pago.service';
import { FormaPagoModel } from '../../../models/forma_pago.model';
import { InvCompraModel, InvDetalleCompraModel, InvPedidoModel, InvProductoModel, InvProveedorModel } from '../../../models/almacen.model';

// ============================================================================
// DIALOG FORM: ALTA / EDICIÓN DE PROVEEDOR (inv_proveedor)
// ============================================================================
@Component({
  selector: 'app-almacen-proveedor-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
    BotonGuardarDirective,
    PreventEnterSubmitDirective,
    CdkDrag,
    CdkDragHandle
  ],
  template: `
    <form autocomplete="off" (ngSubmit)="submit(f)" #f="ngForm" appPreventEnterSubmit>
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        {{ proveedor.id ? 'EDITAR PROVEEDOR' : 'NUEVO PROVEEDOR' }}
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color:white">close</mat-icon>
        </button>
      </h1>

      <mat-dialog-content class="mat-typography px-3 pt-2">
        <div class="row g-2">
          <div class="col-12">
            <mat-form-field class="w-100">
              <mat-label>Razón Social / Nombre del Proveedor</mat-label>
              <input matInput [(ngModel)]="proveedor.descripcion" name="descripcion" maxlength="100" required />
            </mat-form-field>
          </div>

          <div class="col-12 col-md-6">
            <mat-form-field class="w-100">
              <mat-label>Representante / Contacto</mat-label>
              <input matInput [(ngModel)]="proveedor.representante" name="representante" maxlength="100" />
            </mat-form-field>
          </div>

          <div class="col-12 col-md-6">
            <mat-form-field class="w-100">
              <mat-label>Teléfono / Celular</mat-label>
              <input matInput [(ngModel)]="proveedor.telefono" name="telefono" maxlength="100" />
            </mat-form-field>
          </div>

          <div class="col-12 col-md-6">
            <mat-form-field class="w-100">
              <mat-label>Correo Electrónico</mat-label>
              <input matInput type="email" [(ngModel)]="proveedor.email" name="email" maxlength="150" />
            </mat-form-field>
          </div>

          <div class="col-12 col-md-6">
            <mat-form-field class="w-100">
              <mat-label>Dirección</mat-label>
              <input matInput [(ngModel)]="proveedor.direccion" name="direccion" maxlength="100" />
            </mat-form-field>
          </div>
        </div>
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
export class AlmacenProveedorFormComponent {
  @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective;
  proveedor: InvProveedorModel;

  constructor(
    public dialogRef: MatDialogRef<AlmacenProveedorFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { proveedor?: InvProveedorModel },
    private almacenService: AlmacenService,
    private alertService: AlertService
  ) {
    this.proveedor = {
      descripcion: '',
      representante: '',
      telefono: '',
      email: '',
      direccion: '',
      ...(data?.proveedor || {})
    };
  }

  submit(f: NgForm): void {
    if (!f.valid || !this.proveedor.descripcion?.trim()) {
      this.alertService.show('Ingrese la razón social o nombre del proveedor', { duration: 3000, type: 'info' });
      return;
    }

    this.botonGuardarDirectiva.deshabilitarFormBoton();
    const obs = this.proveedor.id
      ? this.almacenService.actualizarProveedor(this.proveedor.id, this.proveedor)
      : this.almacenService.crearProveedor(this.proveedor);

    obs.subscribe({
      next: res => {
        if (res.correcto) {
          this.dialogRef.close(res);
        } else {
          this.botonGuardarDirectiva.habilitarFormBoton();
          this.alertService.show(res.mensaje || 'No se pudo guardar el proveedor', { duration: 3500, type: 'info' });
        }
      },
      error: () => {
        this.botonGuardarDirectiva.habilitarFormBoton();
        this.alertService.show('Error al guardar el proveedor', { duration: 3500, type: 'error' });
      }
    });
  }
}

// ============================================================================
// MODAL CATÁLOGO DE PROVEEDORES (GESTIÓN COMPLETA inv_proveedor)
// ============================================================================
@Component({
  selector: 'app-almacen-proveedores-catalogo-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatPaginatorModule,
    CdkDrag,
    CdkDragHandle
  ],
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }],
  template: `
    <div>
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        <div class="d-flex align-items-center gap-2">
          <mat-icon style="color: white;">local_shipping</mat-icon>
          <span>CATÁLOGO DE PROVEEDORES</span>
        </div>
        <button mat-icon-button (click)="cerrar()" type="button">
          <mat-icon style="color: white;">close</mat-icon>
        </button>
      </h1>

      <div class="px-3 py-2 bg-light border-bottom d-flex flex-wrap gap-2 align-items-center">
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="ms-auto" style="min-width: 260px;">
          <mat-label>Buscar proveedor...</mat-label>
          <input matInput (keyup)="buscar(txtProv.value)" #txtProv />
          <mat-icon matSuffix class="text-primary">search</mat-icon>
        </mat-form-field>
      </div>

      <mat-dialog-content class="mat-typography p-0">
        <div class="table-responsive">
          <table mat-table [dataSource]="dataSource" class="w-100">
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef style="text-align: left; vertical-align: middle; min-width: 120px;">
                <div style="display: flex; align-items: center;">
                  <button
                    mat-icon-button
                    type="button"
                    (click)="nuevoProveedor()"
                    class="bg-success text-black"
                    matTooltip="Nuevo Proveedor"
                  >
                    <mat-icon>add</mat-icon>
                  </button>
                  <span style="margin-left: 8px;">Acciones</span>
                </div>
              </th>
              <td mat-cell *matCellDef="let p">
                <button mat-icon-button type="button" class="text-primary" matTooltip="Editar" (click)="editarProveedor(p)">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button type="button" class="text-danger" matTooltip="Eliminar" (click)="eliminarProveedor(p)">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <ng-container matColumnDef="descripcion">
              <th mat-header-cell *matHeaderCellDef>Proveedor</th>
              <td mat-cell *matCellDef="let p" class="fw-semibold">{{ p.descripcion }}</td>
            </ng-container>

            <ng-container matColumnDef="representante">
              <th mat-header-cell *matHeaderCellDef>Representante</th>
              <td mat-cell *matCellDef="let p">{{ p.representante || '-' }}</td>
            </ng-container>

            <ng-container matColumnDef="telefono">
              <th mat-header-cell *matHeaderCellDef>Teléfono</th>
              <td mat-cell *matCellDef="let p">{{ p.telefono || '-' }}</td>
            </ng-container>

            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Email</th>
              <td mat-cell *matCellDef="let p">{{ p.email || '-' }}</td>
            </ng-container>

            <ng-container matColumnDef="direccion">
              <th mat-header-cell *matHeaderCellDef>Dirección</th>
              <td mat-cell *matCellDef="let p">{{ p.direccion || '-' }}</td>
            </ng-container>

            <tr *matNoDataRow>
              <td colspan="6" class="text-center py-3">No hay proveedores registrados</td>
            </tr>

            <tr mat-header-row *matHeaderRowDef="displayedColumns" class="bg-dark text-white"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10, 20]" [pageSize]="10" showFirstLastButtons class="bg-light"></mat-paginator>
      </mat-dialog-content>

      <mat-dialog-actions class="d-flex justify-content-end bg-light">
        <button mat-raised-button type="button" class="bg-primary text-white" (click)="cerrar()">Cerrar</button>
      </mat-dialog-actions>
    </div>
  `
})
export class AlmacenProveedoresCatalogoModalComponent implements AfterViewInit {
  readonly dialog = inject(MatDialog);
  displayedColumns: string[] = ['actions', 'descripcion', 'representante', 'telefono', 'email', 'direccion'];
  proveedores: InvProveedorModel[] = [];
  dataSource = new MatTableDataSource<InvProveedorModel>([]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    public dialogRef: MatDialogRef<AlmacenProveedoresCatalogoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { proveedores: InvProveedorModel[] },
    private almacenService: AlmacenService,
    private alertService: AlertService
  ) {
    this.actualizarLista(data.proveedores || []);
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  private actualizarLista(lista: InvProveedorModel[]): void {
    this.proveedores = [...lista];
    this.dataSource = new MatTableDataSource<InvProveedorModel>(this.proveedores);
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  buscar(filtro: string): void {
    this.dataSource.filter = (filtro || '').trim().toLowerCase();
  }

  nuevoProveedor(): void {
    const ref = this.dialog.open(AlmacenProveedorFormComponent, {
      data: {},
      width: '98vw',
      maxWidth: '580px',
      disableClose: true
    });
    ref.afterClosed().subscribe(res => {
      if (res?.correcto) {
        const dato = JSON.parse(res.dato);
        this.actualizarLista(dato.proveedores || []);
        this.alertService.show('Proveedor registrado correctamente', { duration: 3000, type: 'success' });
      }
    });
  }

  editarProveedor(p: InvProveedorModel): void {
    const ref = this.dialog.open(AlmacenProveedorFormComponent, {
      data: { proveedor: p },
      width: '98vw',
      maxWidth: '580px',
      disableClose: true
    });
    ref.afterClosed().subscribe(res => {
      if (res?.correcto) {
        const dato = JSON.parse(res.dato);
        this.actualizarLista(dato.proveedores || []);
        this.alertService.show('Proveedor actualizado correctamente', { duration: 3000, type: 'success' });
      }
    });
  }

  eliminarProveedor(p: InvProveedorModel): void {
    if (!p.id) return;
    const ref = this.dialog.open(ConfirmarEliminarComponent, {
      width: '250px',
      data: p.id
    });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado && p.id) {
        this.almacenService.eliminarProveedor(p.id).subscribe({
          next: res => {
            if (res.correcto) {
              const dato = JSON.parse(res.dato);
              this.actualizarLista(dato.proveedores || []);
            } else {
              this.alertService.show(res.mensaje || 'No se pudo eliminar el proveedor', { duration: 3500, type: 'info' });
            }
          }
        });
      }
    });
  }

  cerrar(): void {
    this.dialogRef.close(this.proveedores);
  }
}

// ============================================================================
// MODAL CATÁLOGO: SELECCIONAR PRODUCTO PARA COMPRA
// ============================================================================
@Component({
  selector: 'app-almacen-seleccionar-producto-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    CdkDrag,
    CdkDragHandle
  ],
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }],
  template: `
    <div>
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        <div class="d-flex align-items-center gap-2">
          <mat-icon style="color: white;">inventory_2</mat-icon>
          <span>CATÁLOGO DE PRODUCTOS</span>
        </div>
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color: white;">close</mat-icon>
        </button>
      </h1>

      <div class="px-3 py-2 bg-light border-bottom">
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-100">
          <mat-label>Buscar producto...</mat-label>
          <input matInput (keyup)="buscar(txtBusqueda.value)" #txtBusqueda placeholder="Código, nombre o categoría..." />
          <mat-icon matSuffix class="text-primary">search</mat-icon>
        </mat-form-field>
      </div>

      <mat-dialog-content class="mat-typography p-0">
        <div class="table-responsive">
          <table mat-table [dataSource]="dataSource" class="w-100">
            <ng-container matColumnDef="select">
              <th mat-header-cell *matHeaderCellDef class="text-center" style="width: 110px;">Acción</th>
              <td mat-cell *matCellDef="let row" class="text-center">
                <button
                  mat-raised-button
                  type="button"
                  (click)="seleccionar(row)"
                  [class.bg-success]="row.id === productoActualId"
                  [class.bg-primary]="row.id !== productoActualId"
                  class="text-white btn-sm"
                >
                  <mat-icon style="font-size: 16px; width: 16px; height: 16px;">{{ row.id === productoActualId ? 'check_circle' : 'check' }}</mat-icon>
                  <span>{{ row.id === productoActualId ? 'Actual' : 'Elegir' }}</span>
                </button>
              </td>
            </ng-container>

            <ng-container matColumnDef="sku">
              <th mat-header-cell *matHeaderCellDef>Código</th>
              <td mat-cell *matCellDef="let row">{{ row.sku }}</td>
            </ng-container>

            <ng-container matColumnDef="nombre">
              <th mat-header-cell *matHeaderCellDef>Producto</th>
              <td mat-cell *matCellDef="let row">{{ row.nombre }}</td>
            </ng-container>

            <ng-container matColumnDef="categoria_nombre">
              <th mat-header-cell *matHeaderCellDef>Categoría</th>
              <td mat-cell *matCellDef="let row">{{ row.categoria_nombre }}</td>
            </ng-container>

            <ng-container matColumnDef="unidad_medida">
              <th mat-header-cell *matHeaderCellDef>Unidad</th>
              <td mat-cell *matCellDef="let row">{{ row.unidad_medida }}</td>
            </ng-container>

            <ng-container matColumnDef="stock_actual">
              <th mat-header-cell *matHeaderCellDef class="text-end">Cantidad</th>
              <td mat-cell *matCellDef="let row" class="text-end">
                {{ row.stock_actual ?? 0 }}
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns" class="bg-dark text-white"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10, 20]" [pageSize]="10" showFirstLastButtons class="bg-light"></mat-paginator>
      </mat-dialog-content>

      <mat-dialog-actions class="d-flex justify-content-end bg-light">
        <button mat-raised-button mat-dialog-close type="button" class="bg-primary text-white">Cerrar</button>
      </mat-dialog-actions>
    </div>
  `
})
export class AlmacenSeleccionarProductoModalComponent implements AfterViewInit {
  displayedColumns: string[] = ['select', 'sku', 'nombre', 'categoria_nombre', 'unidad_medida', 'stock_actual'];
  dataSource: MatTableDataSource<InvProductoModel>;
  productoActualId: number | null = null;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    public dialogRef: MatDialogRef<AlmacenSeleccionarProductoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { productos: InvProductoModel[]; productoActualId?: number | null }
  ) {
    this.dataSource = new MatTableDataSource<InvProductoModel>(data.productos || []);
    this.productoActualId = data.productoActualId || null;
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  buscar(filtro: string): void {
    this.dataSource.filter = (filtro || '').trim().toLowerCase();
  }

  seleccionar(producto: InvProductoModel): void {
    this.dialogRef.close(producto);
  }
}

// ============================================================================
// MODAL: IMPORTAR ORDEN DE PEDIDO A COMPRA
// ============================================================================
@Component({
  selector: 'app-almacen-seleccionar-pedido-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    CdkDrag,
    CdkDragHandle
  ],
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }],
  template: `
    <div>
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        <div class="d-flex align-items-center gap-2">
          <mat-icon style="color: white;">assignment_returned</mat-icon>
          <span>IMPORTAR ORDEN DE PEDIDO</span>
        </div>
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color: white;">close</mat-icon>
        </button>
      </h1>

      <div class="px-3 py-2 bg-light border-bottom">
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-100">
          <mat-label>Buscar orden de pedido por número, proveedor u observación...</mat-label>
          <input matInput (keyup)="buscar(txtBusqueda.value)" #txtBusqueda />
          <mat-icon matSuffix class="text-primary">search</mat-icon>
        </mat-form-field>
      </div>

      <mat-dialog-content class="mat-typography p-0">
        <div class="table-responsive">
          <table mat-table [dataSource]="dataSource" class="w-100">
            <ng-container matColumnDef="select">
              <th mat-header-cell *matHeaderCellDef class="text-center" style="width: 120px;">Acción</th>
              <td mat-cell *matCellDef="let row" class="text-center">
                <button
                  mat-raised-button
                  type="button"
                  (click)="seleccionar(row)"
                  [class.bg-success]="row.id === pedidoActualId"
                  [class.bg-primary]="row.id !== pedidoActualId"
                  class="text-white btn-sm"
                >
                  <mat-icon style="font-size: 16px; width: 16px; height: 16px;">
                    {{ row.id === pedidoActualId ? 'check_circle' : 'download' }}
                  </mat-icon>
                  <span>{{ row.id === pedidoActualId ? 'Importado' : 'Importar' }}</span>
                </button>
              </td>
            </ng-container>

            <ng-container matColumnDef="nro_documento">
              <th mat-header-cell *matHeaderCellDef>Nro. Pedido</th>
              <td mat-cell *matCellDef="let row">{{ row.nro_documento }}</td>
            </ng-container>

            <ng-container matColumnDef="proveedor_nombre">
              <th mat-header-cell *matHeaderCellDef>Proveedor</th>
              <td mat-cell *matCellDef="let row">{{ row.proveedor_nombre }}</td>
            </ng-container>

            <ng-container matColumnDef="fecha">
              <th mat-header-cell *matHeaderCellDef>Fecha</th>
              <td mat-cell *matCellDef="let row">{{ row.fecha | date:'dd/MM/yyyy' }}</td>
            </ng-container>

            <ng-container matColumnDef="total_items">
              <th mat-header-cell *matHeaderCellDef class="text-center">Cantidad</th>
              <td mat-cell *matCellDef="let row" class="text-center">
                {{ row.total_items || row.detalles?.length || 0 }}
              </td>
            </ng-container>

            <ng-container matColumnDef="total_estimado">
              <th mat-header-cell *matHeaderCellDef class="text-end">Total Est. (Bs.)</th>
              <td mat-cell *matCellDef="let row" class="text-end">{{ row.total_estimado | number:'1.2-2' }}</td>
            </ng-container>

            <ng-container matColumnDef="detalle">
              <th mat-header-cell *matHeaderCellDef>Observación</th>
              <td mat-cell *matCellDef="let row">{{ row.detalle || '-' }}</td>
            </ng-container>

            <tr *matNoDataRow>
              <td colspan="7" class="text-center py-4 text-muted">
                No hay órdenes de pedido con estado Recibido disponibles para importar
              </td>
            </tr>

            <tr mat-header-row *matHeaderRowDef="displayedColumns" class="bg-dark text-white"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10, 20]" [pageSize]="10" showFirstLastButtons class="bg-light"></mat-paginator>
      </mat-dialog-content>

      <mat-dialog-actions class="d-flex justify-content-end bg-light">
        <button mat-raised-button mat-dialog-close type="button" class="bg-primary text-white">Cerrar</button>
      </mat-dialog-actions>
    </div>
  `
})
export class AlmacenSeleccionarPedidoModalComponent implements AfterViewInit {
  displayedColumns: string[] = ['select', 'nro_documento', 'proveedor_nombre', 'fecha', 'total_items', 'total_estimado', 'detalle'];
  dataSource: MatTableDataSource<InvPedidoModel>;
  pedidoActualId: number | null = null;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    public dialogRef: MatDialogRef<AlmacenSeleccionarPedidoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { pedidos: InvPedidoModel[]; pedidoActualId?: number | null }
  ) {
    this.dataSource = new MatTableDataSource<InvPedidoModel>(data.pedidos || []);
    this.pedidoActualId = data.pedidoActualId || null;
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  buscar(filtro: string): void {
    this.dataSource.filter = (filtro || '').trim().toLowerCase();
  }

  seleccionar(pedido: InvPedidoModel): void {
    this.dialogRef.close(pedido);
  }
}

// ============================================================================
// DIALOG FORM: COMPRA DE ALMACÉN (CABECERA Y DETALLE)
// ============================================================================
@Component({
  selector: 'app-almacen-compra-form',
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
    MatTooltipModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    BotonGuardarDirective,
    PreventEnterSubmitDirective,
    CdkDrag,
    CdkDragHandle
  ],
  template: `
    <form autocomplete="off" (ngSubmit)="guardar()" #f="ngForm" appPreventEnterSubmit>
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        {{ compra.id ? 'EDITAR COMPRA ' + (compra.nro_documento || '') : 'NUEVA COMPRA DE ALMACÉN' }}
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color:white">close</mat-icon>
        </button>
      </h1>

      <mat-dialog-content class="mat-typography px-3 pt-2">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-4">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Proveedor</mat-label>
              <mat-select [(ngModel)]="compra.proveedor_id" name="proveedor_id" required>
                @for (prov of proveedores; track prov.id) {
                  <mat-option [value]="prov.id">
                    {{ prov.descripcion }}{{ prov.telefono ? ' (' + prov.telefono + ')' : '' }}
                  </mat-option>
                }
              </mat-select>
              <button
                mat-icon-button
                matSuffix
                type="button"
                color="primary"
                matTooltip="Nuevo Proveedor"
                (click)="$event.stopPropagation(); abrirModalNuevoProveedor()"
              >
                <mat-icon>add_circle_outline</mat-icon>
              </button>
              @if (compra.proveedor_id) {
                <button
                  mat-icon-button
                  matSuffix
                  type="button"
                  class="text-secondary"
                  matTooltip="Editar Proveedor Seleccionado"
                  (click)="$event.stopPropagation(); abrirModalEditarProveedorActual()"
                >
                  <mat-icon>edit</mat-icon>
                </button>
              }
            </mat-form-field>
          </div>

          <div class="col-12 col-md-4">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Forma de Pago</mat-label>
              <mat-select [(ngModel)]="compra.forma_pago_id" name="forma_pago_id" required>
                @for (fp of formasPago; track fp.id) {
                  <mat-option [value]="fp.id">{{ fp.descripcion }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>

          <div class="col-12 col-md-4">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Fecha de Compra</mat-label>
              <input matInput [matDatepicker]="picker_fecha" [(ngModel)]="compra.fecha" name="fecha" (click)="picker_fecha.open()" required />
              <mat-datepicker-toggle matIconSuffix [for]="picker_fecha"></mat-datepicker-toggle>
              <mat-datepicker #picker_fecha></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="col-12">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Observación</mat-label>
              <input matInput [(ngModel)]="compra.observacion" name="observacion" maxlength="500" placeholder="Ej. Nro. de factura, recibo o detalle de la compra..." />
            </mat-form-field>
          </div>
        </div>

        <div class="bg-light border rounded p-2 mt-2 mb-2">
          <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <span class="fw-bold text-dark" style="font-size: 13px;">Detalle de Productos Comprados</span>
              @if (compra.pedido_nro_documento) {
                <span class="badge bg-info text-dark d-inline-flex align-items-center gap-1">
                  <mat-icon style="font-size: 14px; width: 14px; height: 14px;">link</mat-icon>
                  Pedido: {{ compra.pedido_nro_documento }}
                  <button
                    type="button"
                    class="btn-close"
                    style="font-size: 9px;"
                    matTooltip="Desvincular orden de pedido"
                    (click)="desvincularPedido()"
                  ></button>
                </span>
              }
            </div>

            <button
              mat-stroked-button
              type="button"
              color="primary"
              [disabled]="cargandoPedidos"
              (click)="abrirModalImportarPedido()"
              matTooltip="Cargar productos desde una Orden de Pedido (podrá ajustar cantidades, precios o agregar más productos)"
            >
              @if (cargandoPedidos) {
                <mat-icon><mat-spinner diameter="18"></mat-spinner></mat-icon>
              } @else {
                <mat-icon>assignment_returned</mat-icon>
              }
              Importar Orden de Pedido
            </button>
          </div>

          <div class="row g-2 align-items-center">
            <div class="col-12">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>Producto</mat-label>
                <input
                  matInput
                  readonly
                  [value]="nuevoProductoTexto"
                  placeholder="Seleccione un producto..."
                  (click)="abrirSelectorProducto()"
                  style="cursor: pointer;"
                />
                <button mat-icon-button matSuffix type="button" class="text-primary" matTooltip="Buscar producto en catálogo" (click)="abrirSelectorProducto()">
                  <mat-icon>search</mat-icon>
                </button>
              </mat-form-field>
            </div>
          </div>
        </div>

        <div class="table-responsive border rounded">
          <table class="table table-sm align-middle mb-0">
            <thead class="bg-dark text-white">
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Unidad</th>
                <th style="width: 115px;" class="text-center">Cantidad</th>
                <th style="width: 125px;" class="text-center">Costo Unit. (Bs.)</th>
                <th style="width: 145px;" class="text-center">Fecha Venc.</th>
                <th class="text-end">Subtotal</th>
                <th class="text-center">Quitar</th>
              </tr>
            </thead>
            <tbody>
              @if (compra.detalles.length === 0) {
                <tr>
                  <td colspan="8" class="text-center py-3 text-muted">Agregue productos desde el buscador</td>
                </tr>
              }
              @for (item of compra.detalles; track $index) {
                <tr>
                  <td>{{ item.producto_sku }}</td>
                  <td>{{ item.producto_nombre }}</td>
                  <td>{{ item.unidad_medida }}</td>
                  <td>
                    <input
                      [id]="'compra-cant-' + item.producto_id"
                      type="number"
                      step="1"
                      min="1"
                      class="form-control form-control-sm text-center"
                      [(ngModel)]="item.cantidad"
                      [ngModelOptions]="{standalone: true}"
                      (ngModelChange)="recalcularFila(item)"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      class="form-control form-control-sm text-center"
                      [(ngModel)]="item.costo_unitario"
                      [ngModelOptions]="{standalone: true}"
                      (ngModelChange)="recalcularFila(item)"
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      class="form-control form-control-sm text-center"
                      [(ngModel)]="item.fecha_vencimiento"
                      [ngModelOptions]="{standalone: true}"
                    />
                  </td>
                  <td class="text-end">{{ (item.cantidad * item.costo_unitario) | number:'1.2-2' }}</td>
                  <td class="text-center">
                    <button mat-icon-button type="button" class="text-danger" (click)="quitarItem($index)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
            <tfoot class="bg-light">
              <tr>
                <td colspan="6" class="text-end fw-bold">TOTAL COMPRA (Bs.):</td>
                <td class="text-end fw-bold fs-6">{{ calcularTotal() | number:'1.2-2' }}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions class="d-flex justify-content-around bg-light">
        <button mat-raised-button mat-dialog-close type="button" class="bg-primary text-white">Cancelar</button>
        <button mat-raised-button type="submit" class="bg-success text-black" appBotonGuardar [form]="f">
          <mat-icon class="d-none"><mat-spinner diameter="18"></mat-spinner></mat-icon>Guardar Compra
        </button>
      </mat-dialog-actions>
    </form>
  `
})
export class AlmacenCompraFormComponent {
  @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective;
  readonly dialog = inject(MatDialog);
  compra: InvCompraModel;
  proveedores: InvProveedorModel[] = [];
  productos: InvProductoModel[] = [];
  pedidos: InvPedidoModel[] = [];
  formasPago: FormaPagoModel[] = [];

  nuevoProductoId = 0;
  nuevoProductoTexto = '';
  nuevaCantidad = 1;
  nuevoCosto = 0;
  cargandoPedidos = false;

  constructor(
    public dialogRef: MatDialogRef<AlmacenCompraFormComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      compra: InvCompraModel;
      proveedores: InvProveedorModel[];
      productos: InvProductoModel[];
      pedidos?: InvPedidoModel[];
      formasPago?: FormaPagoModel[];
    },
    private almacenService: AlmacenService,
    private alertService: AlertService
  ) {
    this.compra = {
      ...data.compra,
      fecha: (data.compra.fecha ? moment(data.compra.fecha) : moment()) as any,
      detalles: (data.compra.detalles || []).map(d => ({
        ...d,
        fecha_vencimiento: d.fecha_vencimiento ? String(d.fecha_vencimiento).slice(0, 10) : null
      }))
    };
    this.proveedores = [...(data.proveedores || [])];
    this.productos = [...(data.productos || [])];
    this.pedidos = [...(data.pedidos || [])];
    this.formasPago = [...(data.formasPago || [])];
  }

  abrirModalImportarPedido(): void {
    if (this.cargandoPedidos) return;
    this.cargandoPedidos = true;
    this.almacenService.listarPedidos().subscribe({
      next: listaPedidos => {
        this.cargandoPedidos = false;
        this.pedidos = listaPedidos || [];
        const pedidosRecibidos = this.pedidos.filter(
          p =>
            (Number(p.estado_pedido_id) === 2 && !p.compra_id) ||
            Number(p.id) === Number(this.compra.pedido_id)
        );

        const selRef = this.dialog.open(AlmacenSeleccionarPedidoModalComponent, {
          data: {
            pedidos: pedidosRecibidos,
            pedidoActualId: this.compra.pedido_id || null
          },
          width: '98vw',
          maxWidth: '920px'
        });

        selRef.afterClosed().subscribe((pedido: InvPedidoModel | undefined) => {
          if (!pedido || !pedido.id) return;

          this.compra.pedido_id = pedido.id;
          this.compra.pedido_nro_documento = pedido.nro_documento || `PED-${pedido.id}`;

          if (pedido.proveedor_id) {
            this.compra.proveedor_id = pedido.proveedor_id;
            this.compra.proveedor_nombre = pedido.proveedor_nombre || '';
          }

          if (!this.compra.observacion?.trim()) {
            this.compra.observacion = `Importado de ${this.compra.pedido_nro_documento}` + (pedido.detalle ? ` - ${pedido.detalle}` : '');
          }

          const itemsPedido = pedido.detalles || [];
          for (const itemPed of itemsPedido) {
            const prodCat = this.productos.find(x => Number(x.id) === Number(itemPed.producto_id));
            const cant = Math.max(0.001, Number(itemPed.cantidad || 1));
            const costo = Math.max(0, Number(itemPed.pu_referencial ?? prodCat?.costo_referencial ?? 0));

            const existente = this.compra.detalles.find(d => Number(d.producto_id) === Number(itemPed.producto_id));
            if (existente) {
              existente.cantidad = cant;
              existente.costo_unitario = costo;
              existente.subtotal = Number((cant * costo).toFixed(4));
            } else {
              this.compra.detalles.push({
                producto_id: itemPed.producto_id,
                producto_sku: itemPed.producto_sku || prodCat?.sku || '',
                producto_nombre: itemPed.producto_nombre || prodCat?.nombre || '',
                unidad_medida: itemPed.unidad_medida || prodCat?.unidad_medida || 'UND',
                cantidad: cant,
                costo_unitario: costo,
                subtotal: Number((cant * costo).toFixed(4))
              });
            }
          }

          this.calcularTotal();
          this.alertService.show(
            `Orden ${this.compra.pedido_nro_documento} importada. Puede ajustar cantidades, costos o adicionar más productos.`,
            { duration: 4000, type: 'success' }
          );
        });
      },
      error: () => {
        this.cargandoPedidos = false;
        this.alertService.show('Error al cargar los pedidos recibidos', { duration: 3500, type: 'error' });
      }
    });
  }

  desvincularPedido(): void {
    this.compra.pedido_id = null;
    this.compra.pedido_nro_documento = null;
  }

  abrirModalNuevoProveedor(): void {
    const provDialogRef = this.dialog.open(AlmacenProveedorFormComponent, {
      data: {},
      width: '98vw',
      maxWidth: '580px',
      disableClose: true
    });

    provDialogRef.afterClosed().subscribe(res => {
      if (res?.correcto) {
        const dato = JSON.parse(res.dato);
        if (dato.proveedores) {
          this.proveedores = dato.proveedores;
        }
        if (dato.proveedor?.id) {
          this.compra.proveedor_id = dato.proveedor.id;
        }
      }
    });
  }

  abrirModalEditarProveedorActual(): void {
    const actual = this.proveedores.find(p => Number(p.id) === Number(this.compra.proveedor_id));
    if (!actual) return;

    const provDialogRef = this.dialog.open(AlmacenProveedorFormComponent, {
      data: { proveedor: actual },
      width: '98vw',
      maxWidth: '580px',
      disableClose: true
    });

    provDialogRef.afterClosed().subscribe(res => {
      if (res?.correcto) {
        const dato = JSON.parse(res.dato);
        if (dato.proveedores) {
          this.proveedores = dato.proveedores;
        }
      }
    });
  }

  abrirSelectorProducto(): void {
    const selRef = this.dialog.open(AlmacenSeleccionarProductoModalComponent, {
      data: { productos: this.productos, productoActualId: this.nuevoProductoId || null },
      width: '98vw',
      maxWidth: '900px',
      disableClose: false
    });

    selRef.afterClosed().subscribe((prod: InvProductoModel | undefined) => {
      if (prod && prod.id) {
        this.onProductoChange(prod.id);
        this.agregarItem();
        this.nuevoProductoId = 0;
        this.nuevoProductoTexto = '';
        setTimeout(() => {
          const el = document.getElementById(`compra-cant-${prod.id}`) as HTMLInputElement | null;
          if (el) {
            el.focus();
            el.select();
          }
        }, 50);
      }
    });
  }

  onProductoChange(id: number): void {
    this.nuevoProductoId = Number(id);
    const p = this.productos.find(x => Number(x.id) === this.nuevoProductoId);
    if (p) {
      this.nuevoProductoTexto = `[${p.sku}] ${p.nombre} (${p.unidad_medida})`;
      this.nuevoCosto = Number(p.costo_referencial || 0);
    }
  }

  agregarItem(): void {
    const p = this.productos.find(x => Number(x.id) === Number(this.nuevoProductoId));
    if (!p || !p.id || Number(this.nuevaCantidad) <= 0 || Number(this.nuevoCosto) < 0) {
      this.alertService.show('Seleccione un producto y cantidad válida', { duration: 3000, type: 'info' });
      return;
    }

    const existente = this.compra.detalles.find(d => Number(d.producto_id) === Number(p.id));
    if (existente) {
      existente.cantidad = Number((Number(existente.cantidad) + Number(this.nuevaCantidad)).toFixed(3));
      existente.costo_unitario = Number(this.nuevoCosto);
      this.recalcularFila(existente);
    } else {
      const cant = Number(this.nuevaCantidad);
      const costo = Number(this.nuevoCosto);
      this.compra.detalles.push({
        producto_id: p.id,
        producto_sku: p.sku,
        producto_nombre: p.nombre,
        unidad_medida: p.unidad_medida,
        cantidad: cant,
        costo_unitario: costo,
        subtotal: Number((cant * costo).toFixed(4))
      });
    }

    this.nuevaCantidad = 1;
    this.calcularTotal();
  }

  recalcularFila(item: InvDetalleCompraModel): void {
    const cant = Math.max(0, Number(item.cantidad || 0));
    const costo = Math.max(0, Number(item.costo_unitario || 0));
    item.subtotal = Number((cant * costo).toFixed(4));
    this.calcularTotal();
  }

  quitarItem(idx: number): void {
    this.compra.detalles.splice(idx, 1);
    this.calcularTotal();
  }

  calcularTotal(): number {
    const t = (this.compra.detalles || []).reduce(
      (acc, it) => acc + Math.max(0, Number(it.cantidad || 0)) * Math.max(0, Number(it.costo_unitario || 0)),
      0
    );
    this.compra.total = Number(t.toFixed(2));
    return this.compra.total;
  }

  guardar(): void {
    if (!this.compra.proveedor_id) {
      this.alertService.show('Debe seleccionar un proveedor', { duration: 3000, type: 'info' });
      return;
    }
    if (!this.compra.forma_pago_id) {
      this.alertService.show('Debe seleccionar una forma de pago', { duration: 3000, type: 'info' });
      return;
    }
    if (this.compra.detalles.length === 0) {
      this.alertService.show('Debe agregar al menos un producto al detalle', { duration: 3000, type: 'info' });
      return;
    }

    const hayCantidadInvalida = this.compra.detalles.some(
      d => d.cantidad === null || d.cantidad === undefined || (d.cantidad as any) === '' || isNaN(Number(d.cantidad)) || Number(d.cantidad) <= 0
    );
    if (hayCantidadInvalida) {
      this.alertService.show('Revise que todas las cantidades no estén en blanco y sean mayores a cero', { duration: 3500, type: 'info' });
      return;
    }

    const hayPrecioInvalido = this.compra.detalles.some(
      d => d.costo_unitario === null || d.costo_unitario === undefined || (d.costo_unitario as any) === '' || isNaN(Number(d.costo_unitario)) || Number(d.costo_unitario) <= 0
    );
    if (hayPrecioInvalido) {
      this.alertService.show('Revise que todos los costos unitarios no estén en blanco y sean mayores a cero', { duration: 3500, type: 'info' });
      return;
    }

    const provSel = this.proveedores.find(p => Number(p.id) === Number(this.compra.proveedor_id));

    this.botonGuardarDirectiva.deshabilitarFormBoton();
    const payload: InvCompraModel = {
      ...this.compra,
      proveedor_nombre: provSel?.descripcion || this.compra.proveedor_nombre || 'Proveedor General',
      fecha: moment(this.compra.fecha).format('YYYY-MM-DD'),
      detalles: this.compra.detalles.map(d => ({
        ...d,
        fecha_vencimiento: d.fecha_vencimiento ? String(d.fecha_vencimiento).slice(0, 10) : null
      }))
    };
    const obs = this.compra.id
      ? this.almacenService.actualizarCompra(this.compra.id, payload)
      : this.almacenService.crearCompra(payload);

    obs.subscribe({
      next: res => {
        if (res.correcto) {
          this.dialogRef.close({ res, proveedores: this.proveedores });
        } else {
          this.botonGuardarDirectiva.habilitarFormBoton();
          this.alertService.show(res.mensaje || 'Error al guardar la compra', { duration: 3500, type: 'info' });
        }
      },
      error: () => {
        this.botonGuardarDirectiva.habilitarFormBoton();
        this.alertService.show('Error al guardar la compra', { duration: 3500, type: 'error' });
      }
    });
  }
}

// ============================================================================
// VISTA PRINCIPAL: COMPRAS DE ALMACÉN
// ============================================================================
@Component({
  selector: 'app-almacen-compras',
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
    MatTooltipModule
  ],
  templateUrl: './almacen-compras.html',
  styleUrl: './almacen-compras.scss',
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }]
})
export class AlmacenComprasComponent implements AfterViewInit {
  readonly dialog = inject(MatDialog);
  compras: InvCompraModel[] = [];
  compra!: InvCompraModel;
  proveedores: InvProveedorModel[] = [];
  productos: InvProductoModel[] = [];
  pedidos: InvPedidoModel[] = [];
  formasPago: FormaPagoModel[] = [];
  buttonEnabled = false;

  displayedColumns: string[] = [
    'actions',
    'nro_documento',
    'proveedor_nombre',
    'fecha',
    'forma_pago_nombre',
    'total_items',
    'total',
    'observacion'
  ];
  dataSource: MatTableDataSource<InvCompraModel> = new MatTableDataSource<InvCompraModel>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private almacenService: AlmacenService,
    private formaPagoService: FormaPagoService,
    private alertService: AlertService
  ) {
    this.cargarDatos();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  cargarDatos(): void {
    forkJoin({
      compras: this.almacenService.listarCompras(),
      proveedores: this.almacenService.listarProveedores(),
      productos: this.almacenService.listarProductos(),
      pedidos: this.almacenService.listarPedidos(),
      formasPago: this.formaPagoService.listar_public()
    }).subscribe({
      next: res => {
        this.proveedores = res.proveedores || [];
        this.productos = res.productos || [];
        this.pedidos = res.pedidos || [];
        this.formasPago = res.formasPago || [];
        this.actualizarDataSource(res.compras || []);
        this.buttonEnabled = true;
      }
    });
  }

  actualizarDataSource(lista: InvCompraModel[]): void {
    this.compras = lista;
    this.dataSource = new MatTableDataSource<InvCompraModel>(lista);
    this.dataSource.paginator = this.paginator;
  }

  abrirCatalogoProveedores(): void {
    const ref = this.dialog.open(AlmacenProveedoresCatalogoModalComponent, {
      data: { proveedores: this.proveedores },
      width: '98vw',
      maxWidth: '900px',
      disableClose: true
    });
    ref.afterClosed().subscribe((listaActualizada: InvProveedorModel[] | undefined) => {
      if (listaActualizada) {
        this.proveedores = listaActualizada;
      }
    });
  }

  mostrarFormularioNuevo(): void {
    const nueva: InvCompraModel = {
      proveedor_id: 0,
      proveedor_nombre: '',
      forma_pago_id: null,
      fecha: new Date().toISOString().slice(0, 10),
      observacion: '',
      detalles: []
    };
    const dialogRef = this.dialog.open(AlmacenCompraFormComponent, {
      data: { compra: nueva, proveedores: this.proveedores, productos: this.productos, pedidos: this.pedidos, formasPago: this.formasPago },
      width: '98vw',
      maxWidth: '980px',
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;
      if (result.proveedores) {
        this.proveedores = result.proveedores;
      }
      if (result.res?.correcto) {
        const data = JSON.parse(result.res.dato);
        this.actualizarDataSource(data.compras);
        this.almacenService.listarPedidos().subscribe(peds => (this.pedidos = peds || []));
        this.almacenService.listarProductos().subscribe(prods => (this.productos = prods || []));
        this.alertService.show('Compra registrada correctamente', { duration: 3000, type: 'success' });
      }
    });
  }

  mostrarEditar(a: InvCompraModel): void {
    this.compra = { ...a };
    const dialogRef = this.dialog.open(AlmacenCompraFormComponent, {
      data: { compra: this.compra, proveedores: this.proveedores, productos: this.productos, pedidos: this.pedidos, formasPago: this.formasPago },
      width: '98vw',
      maxWidth: '980px',
      disableClose: true
    });
    this.cambiarfondoFila('azure');
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.proveedores) {
          this.proveedores = result.proveedores;
        }
        if (result.res?.correcto) {
          const data = JSON.parse(result.res.dato);
          this.actualizarDataSource(data.compras);
          this.almacenService.listarPedidos().subscribe(peds => (this.pedidos = peds || []));
          this.almacenService.listarProductos().subscribe(prods => (this.productos = prods || []));
          this.alertService.show('Compra actualizada correctamente', { duration: 3000, type: 'success' });
        }
      }
      this.cambiarfondoFila('');
    });
  }

  mostrarConfirmarAnular(enterAnimationDuration: string, exitAnimationDuration: string, a: InvCompraModel): void {
    this.compra = a;
    const dialogRef = this.dialog.open(ConfirmarEliminarComponent, {
      width: '250px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: this.compra.id
    });
    this.cambiarfondoFila('MistyRose');
    dialogRef.afterClosed().subscribe(result => {
      if (result && this.compra.id) {
        this.almacenService.eliminarCompra(this.compra.id).subscribe({
          next: res => {
            if (res.correcto) {
              const data = JSON.parse(res.dato);
              this.actualizarDataSource(data.compras);
              this.almacenService.listarPedidos().subscribe(peds => (this.pedidos = peds || []));
              this.almacenService.listarProductos().subscribe(prods => (this.productos = prods || []));
              this.alertService.show('Compra eliminada correctamente', { duration: 3000, type: 'success' });
            } else {
              this.cambiarfondoFila('');
              this.alertService.show(res.mensaje || 'No se pudo anular la compra', { duration: 4500, type: 'info' });
            }
          },
          error: () => {
            this.cambiarfondoFila('');
            this.alertService.show('No se pudo anular la compra', { duration: 4500, type: 'error' });
          }
        });
      } else {
        this.cambiarfondoFila('');
      }
    });
  }

  busqueda(textoBusqueda: string): void {
    this.dataSource.filter = (textoBusqueda || '').trim().toLowerCase();
  }

  verDocumentoPdf(item: InvCompraModel): void {
    if (!item.id) return;
    this.almacenService.obtenerVoucherCompra(item.id).subscribe({
      next: (pdfBase64: string) => {
        if (pdfBase64) {
          this.dialog.open(PdfViewerComponent, {
            width: '92vw',
            maxWidth: '1200px',
            height: '92vh',
            panelClass: 'pdf-viewer-dialog',
            data: {
              pdf_base64: pdfBase64,
              titulo_documento: `Comprobante de Compra #${item.nro_documento || item.id}`
            }
          });
        } else {
          this.alertService.show('No se pudo generar el documento PDF', { duration: 3000, type: 'warning' });
        }
      },
      error: () => {
        this.alertService.show('Error al obtener el Comprobante de Compra en PDF', { duration: 3000, type: 'error' });
      }
    });
  }

  private cambiarfondoFila(color: string): void {
    if (!this.compra?.id) return;
    document.querySelectorAll<HTMLElement>('#fila' + this.compra.id + ' td').forEach(celda => {
      celda.style.backgroundColor = color;
    });
  }
}
