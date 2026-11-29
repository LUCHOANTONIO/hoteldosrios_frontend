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
import { BotonGuardarDirective } from '../../../../base/shared/directives/boton-guardar.directive';
import { AlertService } from '../../../../base/services/local/alert.service';
import { PdfViewerComponent } from '../../../shared/views/pdf-viewer/pdf-viewer';
import { AlmacenService } from '../../../services/almacen.service';
import {
  EstadoPedidoType,
  InvDetallePedidoModel,
  InvPedidoModel,
  InvProductoModel,
  InvProveedorModel
} from '../../../models/almacen.model';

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
    CdkDrag,
    CdkDragHandle
  ],
  template: `
    <form autocomplete="off" (ngSubmit)="submit(f)" #f="ngForm">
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
        <button mat-raised-button type="button" class="bg-success text-black" (click)="nuevoProveedor()">
          <mat-icon>add</mat-icon> Nuevo Proveedor
        </button>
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
              <th mat-header-cell *matHeaderCellDef style="width: 110px;">Acciones</th>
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
// MODAL CATÁLOGO: SELECCIONAR PRODUCTO PARA PEDIDO (inv_producto)
// ============================================================================
@Component({
  selector: 'app-almacen-pedido-producto-selector-modal',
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
          <span>CATÁLOGO DE PRODUCTOS DE ALMACÉN</span>
        </div>
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color: white;">close</mat-icon>
        </button>
      </h1>

      <div class="px-3 py-2 bg-light border-bottom">
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-100">
          <mat-label>Buscar producto por código, nombre o categoría...</mat-label>
          <input matInput (keyup)="buscar(txtBusqueda.value)" #txtBusqueda />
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
                  <mat-icon style="font-size: 16px; width: 16px; height: 16px;">
                    {{ row.id === productoActualId ? 'check_circle' : 'check' }}
                  </mat-icon>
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
              <td mat-cell *matCellDef="let row" class="fw-semibold">{{ row.nombre }}</td>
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
              <th mat-header-cell *matHeaderCellDef class="text-end">Stock / Mín.</th>
              <td mat-cell *matCellDef="let row" class="text-end">
                <span [class.text-danger]="row.alerta_stock" [class.fw-bold]="row.alerta_stock">
                  {{ row.stock_actual ?? 0 }} / {{ row.stock_minimo ?? 0 }}
                </span>
                @if (row.alerta_stock) {
                  <span class="badge bg-danger ms-1">Reponer</span>
                }
              </td>
            </ng-container>

            <ng-container matColumnDef="costo_referencial">
              <th mat-header-cell *matHeaderCellDef class="text-end">Costo Ref.</th>
              <td mat-cell *matCellDef="let row" class="text-end">{{ row.costo_referencial | number:'1.2-2' }}</td>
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
export class AlmacenPedidoProductoSelectorModalComponent implements AfterViewInit {
  displayedColumns: string[] = ['select', 'sku', 'nombre', 'categoria_nombre', 'unidad_medida', 'stock_actual', 'costo_referencial'];
  dataSource: MatTableDataSource<InvProductoModel>;
  productoActualId: number | null = null;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    public dialogRef: MatDialogRef<AlmacenPedidoProductoSelectorModalComponent>,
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
// DIALOG FORM: CREAR / EDITAR ORDEN DE PEDIDO (inv_pedido + inv_detalle_pedido)
// ============================================================================
@Component({
  selector: 'app-almacen-pedido-form',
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
    CdkDrag,
    CdkDragHandle
  ],
  template: `
    <form autocomplete="off" (ngSubmit)="guardar()" #f="ngForm">
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        {{ pedido.id ? 'EDITAR ORDEN DE PEDIDO ' + (pedido.nro_documento || '') : 'NUEVA ORDEN DE PEDIDO' }}
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color:white">close</mat-icon>
        </button>
      </h1>

      <mat-dialog-content class="mat-typography px-3 pt-2">
        <!-- CABECERA DEL PEDIDO -->
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-6">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Proveedor</mat-label>
              <mat-select [(ngModel)]="pedido.proveedor_id" name="proveedor_id" required>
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
              @if (pedido.proveedor_id) {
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

          <div class="col-6 col-md-3">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Fecha de Emisión</mat-label>
              <input matInput [matDatepicker]="picker_emision" [(ngModel)]="fechaEmisionObj" name="fecha" (click)="picker_emision.open()" required />
              <mat-datepicker-toggle matIconSuffix [for]="picker_emision"></mat-datepicker-toggle>
              <mat-datepicker #picker_emision></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="col-6 col-md-3">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Entrega Estimada</mat-label>
              <input matInput [matDatepicker]="picker_entrega" [(ngModel)]="fechaEntregaObj" name="fecha_entrega" (click)="picker_entrega.open()" />
              <mat-datepicker-toggle matIconSuffix [for]="picker_entrega"></mat-datepicker-toggle>
              <mat-datepicker #picker_entrega></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="col-12">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Observaciones / Condiciones de Entrega</mat-label>
              <input matInput [(ngModel)]="pedido.detalle" name="detalle" maxlength="500" placeholder="Ej. Entregar en almacén central en horario de mañana..." />
            </mat-form-field>
          </div>
        </div>

        <!-- BARRA PARA AGREGAR PRODUCTOS Y SUGERENCIA DE STOCK BAJO -->
        <div class="bg-light border rounded p-2 mt-2 mb-2">
          <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-1">
            <span class="fw-bold text-dark" style="font-size: 13px;">Detalle de Productos Solicitados</span>
            <button
              mat-stroked-button
              type="button"
              color="warn"
              (click)="cargarProductosStockBajo()"
              matTooltip="Agregar automáticamente productos cuyo stock actual es menor o igual al stock mínimo"
            >
              <mat-icon>notification_important</mat-icon>
              Sugerir Reposición por Stock Bajo
            </button>
          </div>

          <div class="row g-2 align-items-center">
            <div class="col-12 col-md-5">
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
                <button mat-icon-button matSuffix type="button" class="text-primary" matTooltip="Buscar en catálogo" (click)="abrirSelectorProducto()">
                  <mat-icon>search</mat-icon>
                </button>
              </mat-form-field>
            </div>

            <div class="col-4 col-md-2">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>Cantidad</mat-label>
                <input type="number" step="1" min="0.001" matInput [(ngModel)]="nuevaCantidad" [ngModelOptions]="{standalone: true}" />
              </mat-form-field>
            </div>

            <div class="col-4 col-md-2">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>P/U Ref. (Bs.)</mat-label>
                <input type="number" step="0.01" min="0" matInput [(ngModel)]="nuevoPuReferencial" [ngModelOptions]="{standalone: true}" />
              </mat-form-field>
            </div>

            <div class="col-4 col-md-2">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>Nota ítem</mat-label>
                <input matInput [(ngModel)]="nuevoDetalleItem" [ngModelOptions]="{standalone: true}" placeholder="Marca/presentación" />
              </mat-form-field>
            </div>

            <div class="col-12 col-md-1 text-center">
              <button mat-icon-button type="button" class="bg-success text-black" matTooltip="Agregar al Pedido" (click)="agregarItem()">
                <mat-icon>add</mat-icon>
              </button>
            </div>
          </div>
        </div>

        <!-- TABLA EDITABLE DE DETALLE -->
        <div class="table-responsive border rounded">
          <table class="table table-sm align-middle mb-0">
            <thead class="bg-dark text-white">
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Unidad</th>
                <th style="width: 115px;" class="text-end">Cantidad</th>
                <th style="width: 125px;" class="text-end">P/U Ref. (Bs.)</th>
                <th style="width: 160px;">Nota / Especificación</th>
                <th class="text-end">Subtotal</th>
                <th class="text-center">Quitar</th>
              </tr>
            </thead>
            <tbody>
              @if (pedido.detalles.length === 0) {
                <tr>
                  <td colspan="8" class="text-center py-3 text-muted">
                    Agregue productos desde el buscador o use "Sugerir Reposición por Stock Bajo"
                  </td>
                </tr>
              }
              @for (item of pedido.detalles; track $index) {
                <tr>
                  <td>{{ item.producto_sku }}</td>
                  <td class="fw-semibold">{{ item.producto_nombre }}</td>
                  <td>{{ item.unidad_medida }}</td>
                  <td>
                    <input
                      type="number"
                      step="1"
                      min="0.001"
                      class="form-control form-control-sm text-end"
                      [(ngModel)]="item.cantidad"
                      [ngModelOptions]="{standalone: true}"
                      (ngModelChange)="recalcularFila(item)"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      class="form-control form-control-sm text-end"
                      [(ngModel)]="item.pu_referencial"
                      [ngModelOptions]="{standalone: true}"
                      (ngModelChange)="recalcularFila(item)"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      class="form-control form-control-sm"
                      [(ngModel)]="item.detalle"
                      [ngModelOptions]="{standalone: true}"
                      placeholder="Opcional"
                    />
                  </td>
                  <td class="text-end fw-bold">{{ (item.cantidad * item.pu_referencial) | number:'1.2-2' }}</td>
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
                <td colspan="6" class="text-end fw-bold">TOTAL ESTIMADO DEL PEDIDO (Bs.):</td>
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
          <mat-icon class="d-none"><mat-spinner diameter="18"></mat-spinner></mat-icon>Guardar Pedido
        </button>
      </mat-dialog-actions>
    </form>
  `
})
export class AlmacenPedidoFormComponent {
  @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective;
  readonly dialog = inject(MatDialog);

  pedido: InvPedidoModel;
  proveedores: InvProveedorModel[] = [];
  productos: InvProductoModel[] = [];

  fechaEmisionObj: any;
  fechaEntregaObj: any;

  nuevoProductoId = 0;
  nuevoProductoTexto = '';
  nuevaCantidad = 1;
  nuevoPuReferencial = 0;
  nuevoDetalleItem = '';

  constructor(
    public dialogRef: MatDialogRef<AlmacenPedidoFormComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      pedido: InvPedidoModel;
      proveedores: InvProveedorModel[];
      productos: InvProductoModel[];
    },
    private almacenService: AlmacenService,
    private alertService: AlertService
  ) {
    this.pedido = {
      ...data.pedido,
      detalles: (data.pedido.detalles || []).map(d => ({ ...d }))
    };
    this.proveedores = [...(data.proveedores || [])];
    this.productos = [...(data.productos || [])];

    this.fechaEmisionObj = data.pedido.fecha ? moment(data.pedido.fecha) : moment();
    this.fechaEntregaObj = data.pedido.fecha_entrega ? moment(data.pedido.fecha_entrega) : null;

    if (!this.pedido.proveedor_id && this.proveedores.length > 0 && this.proveedores[0].id) {
      this.pedido.proveedor_id = this.proveedores[0].id;
    }
    if (this.productos.length > 0 && this.productos[0].id) {
      this.onProductoChange(this.productos[0].id);
    }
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
          this.pedido.proveedor_id = dato.proveedor.id;
        }
      }
    });
  }

  abrirModalEditarProveedorActual(): void {
    const actual = this.proveedores.find(p => Number(p.id) === Number(this.pedido.proveedor_id));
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
    const selRef = this.dialog.open(AlmacenPedidoProductoSelectorModalComponent, {
      data: { productos: this.productos, productoActualId: this.nuevoProductoId || null },
      width: '98vw',
      maxWidth: '900px'
    });

    selRef.afterClosed().subscribe((prod: InvProductoModel | undefined) => {
      if (prod?.id) {
        this.onProductoChange(prod.id);
      }
    });
  }

  onProductoChange(id: number): void {
    this.nuevoProductoId = Number(id);
    const p = this.productos.find(x => Number(x.id) === this.nuevoProductoId);
    if (p) {
      this.nuevoProductoTexto = `[${p.sku}] ${p.nombre} (${p.unidad_medida})`;
      this.nuevoPuReferencial = Number(p.costo_referencial || 0);
    }
  }

  agregarItem(): void {
    const p = this.productos.find(x => Number(x.id) === Number(this.nuevoProductoId));
    if (!p || !p.id || Number(this.nuevaCantidad) <= 0 || Number(this.nuevoPuReferencial) < 0) {
      this.alertService.show('Seleccione un producto y cantidad mayor a cero', { duration: 3000, type: 'info' });
      return;
    }

    const existente = this.pedido.detalles.find(d => Number(d.producto_id) === Number(p.id));
    if (existente) {
      existente.cantidad = Number((Number(existente.cantidad) + Number(this.nuevaCantidad)).toFixed(3));
      existente.pu_referencial = Number(this.nuevoPuReferencial);
      if (this.nuevoDetalleItem.trim()) {
        existente.detalle = this.nuevoDetalleItem.trim();
      }
      this.recalcularFila(existente);
    } else {
      const cant = Number(this.nuevaCantidad);
      const pu = Number(this.nuevoPuReferencial);
      this.pedido.detalles.push({
        producto_id: p.id,
        producto_sku: p.sku,
        producto_nombre: p.nombre,
        unidad_medida: p.unidad_medida,
        cantidad: cant,
        pu_referencial: pu,
        subtotal: Number((cant * pu).toFixed(4)),
        detalle: this.nuevoDetalleItem.trim()
      });
    }

    this.nuevaCantidad = 1;
    this.nuevoDetalleItem = '';
    this.calcularTotal();
  }

  cargarProductosStockBajo(): void {
    const criticos = this.productos.filter(p => p.alerta_stock || Number(p.stock_actual ?? 0) <= Number(p.stock_minimo ?? 0));
    if (criticos.length === 0) {
      this.alertService.show('Todos los productos tienen stock suficiente por encima del mínimo', { duration: 3500, type: 'info' });
      return;
    }

    let agregados = 0;
    for (const p of criticos) {
      if (!p.id) continue;
      const yaExiste = this.pedido.detalles.some(d => Number(d.producto_id) === Number(p.id));
      if (yaExiste) continue;

      const stockActual = Number(p.stock_actual ?? 0);
      const stockMinimo = Number(p.stock_minimo ?? 0);
      const sugerido = Math.max(1, stockMinimo > stockActual ? stockMinimo - stockActual : (stockMinimo > 0 ? stockMinimo : 5));
      const pu = Number(p.costo_referencial ?? 0);

      this.pedido.detalles.push({
        producto_id: p.id,
        producto_sku: p.sku,
        producto_nombre: p.nombre,
        unidad_medida: p.unidad_medida,
        cantidad: sugerido,
        pu_referencial: pu,
        subtotal: Number((sugerido * pu).toFixed(4)),
        detalle: 'Reposición por stock mínimo'
      });
      agregados++;
    }

    this.calcularTotal();
    if (agregados > 0) {
      this.alertService.show(`Se agregaron ${agregados} producto(s) con stock bajo al pedido`, { duration: 3500, type: 'success' });
    } else {
      this.alertService.show('Los productos con stock bajo ya están incluidos en el detalle', { duration: 3000, type: 'info' });
    }
  }

  recalcularFila(item: InvDetallePedidoModel): void {
    const cant = Math.max(0, Number(item.cantidad || 0));
    const pu = Math.max(0, Number(item.pu_referencial || 0));
    item.subtotal = Number((cant * pu).toFixed(4));
    this.calcularTotal();
  }

  quitarItem(idx: number): void {
    this.pedido.detalles.splice(idx, 1);
    this.calcularTotal();
  }

  calcularTotal(): number {
    const total = (this.pedido.detalles || []).reduce(
      (acc, it) => acc + Math.max(0, Number(it.cantidad || 0)) * Math.max(0, Number(it.pu_referencial || 0)),
      0
    );
    this.pedido.total_estimado = Number(total.toFixed(2));
    return this.pedido.total_estimado;
  }

  guardar(): void {
    if (!this.pedido.proveedor_id) {
      this.alertService.show('Debe seleccionar o registrar un Proveedor', { duration: 3000, type: 'info' });
      return;
    }
    if (this.pedido.detalles.length === 0) {
      this.alertService.show('Debe agregar al menos un producto al pedido', { duration: 3000, type: 'info' });
      return;
    }
    const hayCantidadInvalida = this.pedido.detalles.some(d => Number(d.cantidad) <= 0 || Number(d.pu_referencial) < 0);
    if (hayCantidadInvalida) {
      this.alertService.show('Revise que todas las cantidades sean mayores a cero', { duration: 3000, type: 'info' });
      return;
    }

    this.botonGuardarDirectiva.deshabilitarFormBoton();

    const payload: InvPedidoModel = {
      ...this.pedido,
      fecha: this.fechaEmisionObj ? moment(this.fechaEmisionObj).format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'),
      fecha_entrega: this.fechaEntregaObj ? moment(this.fechaEntregaObj).format('YYYY-MM-DD') : null
    };

    const obs = this.pedido.id
      ? this.almacenService.actualizarPedido(this.pedido.id, payload)
      : this.almacenService.crearPedido(payload);

    obs.subscribe({
      next: res => {
        if (res.correcto) {
          this.dialogRef.close({ res, proveedores: this.proveedores });
        } else {
          this.botonGuardarDirectiva.habilitarFormBoton();
          this.alertService.show(res.mensaje || 'Error al guardar el pedido', { duration: 3500, type: 'info' });
        }
      },
      error: () => {
        this.botonGuardarDirectiva.habilitarFormBoton();
        this.alertService.show('Error al guardar el pedido', { duration: 3500, type: 'error' });
      }
    });
  }
}

// ============================================================================
// MODAL: RECEPCIONAR PEDIDO Y GENERAR COMPRA + ENTRADA A KARDEX UEPS
// ============================================================================
@Component({
  selector: 'app-almacen-recibir-pedido-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    BotonGuardarDirective,
    CdkDrag,
    CdkDragHandle
  ],
  template: `
    <form autocomplete="off" (ngSubmit)="confirmarRecepcion()" #f="ngForm">
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        RECEPCIONAR PEDIDO {{ pedido.nro_documento }} EN ALMACÉN
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color:white">close</mat-icon>
        </button>
      </h1>

      <mat-dialog-content class="mat-typography px-3 pt-2">
        <div class="alert alert-info py-2 mb-2" style="font-size: 13px;">
          Al confirmar la recepción se generará automáticamente la <strong>Compra</strong> para
          <strong>{{ pedido.proveedor_nombre }}</strong> y se ingresará el stock al <strong>Kardex UEPS</strong>.
          Puede ajustar las cantidades realmente recibidas y los costos finales de factura.
        </div>

        <div class="row g-2 mb-2">
          <div class="col-12 col-md-4">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Fecha de Recepción</mat-label>
              <input matInput [matDatepicker]="picker_rec" [(ngModel)]="fechaRecepcion" name="fechaRecepcion" required />
              <mat-datepicker-toggle matIconSuffix [for]="picker_rec"></mat-datepicker-toggle>
              <mat-datepicker #picker_rec></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="col-12 col-md-4">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Nro. Factura / Recibo (Opcional)</mat-label>
              <input matInput [(ngModel)]="nroDocumentoCompra" name="nroDocumentoCompra" placeholder="Autogenerado si se deja vacío" />
            </mat-form-field>
          </div>

          <div class="col-12 col-md-4">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Nota de Recepción</mat-label>
              <input matInput [(ngModel)]="observacionRecepcion" name="observacionRecepcion" placeholder="Conformidad de entrega..." />
            </mat-form-field>
          </div>
        </div>

        <div class="table-responsive border rounded">
          <table class="table table-sm align-middle mb-0">
            <thead class="bg-dark text-white">
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Unidad</th>
                <th style="width: 130px;" class="text-end">Cant. Recibida</th>
                <th style="width: 140px;" class="text-end">Costo Real (Bs.)</th>
                <th class="text-end">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              @for (it of itemsRecepcion; track $index) {
                <tr>
                  <td>{{ it.producto_sku }}</td>
                  <td class="fw-semibold">{{ it.producto_nombre }}</td>
                  <td>{{ it.unidad_medida }}</td>
                  <td>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      class="form-control form-control-sm text-end"
                      [(ngModel)]="it.cantidad"
                      [ngModelOptions]="{standalone: true}"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      class="form-control form-control-sm text-end"
                      [(ngModel)]="it.costo_unitario"
                      [ngModelOptions]="{standalone: true}"
                    />
                  </td>
                  <td class="text-end fw-bold">{{ (it.cantidad * it.costo_unitario) | number:'1.2-2' }}</td>
                </tr>
              }
            </tbody>
            <tfoot class="bg-light">
              <tr>
                <td colspan="5" class="text-end fw-bold">TOTAL COMPRA A REGISTRAR (Bs.):</td>
                <td class="text-end fw-bold fs-6">{{ calcularTotalCompra() | number:'1.2-2' }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions class="d-flex justify-content-around bg-light">
        <button mat-raised-button mat-dialog-close type="button" class="bg-primary text-white">Cancelar</button>
        <button mat-raised-button type="submit" class="bg-success text-black" appBotonGuardar [form]="f">
          <mat-icon class="d-none"><mat-spinner diameter="18"></mat-spinner></mat-icon>Confirmar Ingreso a Almacén
        </button>
      </mat-dialog-actions>
    </form>
  `
})
export class AlmacenRecibirPedidoModalComponent {
  @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective;
  pedido: InvPedidoModel;
  fechaRecepcion: any = moment();
  nroDocumentoCompra = '';
  observacionRecepcion = '';
  itemsRecepcion: {
    producto_id: number;
    producto_sku?: string;
    producto_nombre?: string;
    unidad_medida?: string;
    cantidad: number;
    costo_unitario: number;
  }[] = [];

  constructor(
    public dialogRef: MatDialogRef<AlmacenRecibirPedidoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { pedido: InvPedidoModel },
    private almacenService: AlmacenService,
    private alertService: AlertService
  ) {
    this.pedido = data.pedido;
    this.itemsRecepcion = (data.pedido.detalles || []).map(d => ({
      producto_id: d.producto_id,
      producto_sku: d.producto_sku,
      producto_nombre: d.producto_nombre,
      unidad_medida: d.unidad_medida,
      cantidad: Number(d.cantidad),
      costo_unitario: Number(d.pu_referencial)
    }));
  }

  calcularTotalCompra(): number {
    return this.itemsRecepcion.reduce(
      (acc, it) => acc + Math.max(0, Number(it.cantidad || 0)) * Math.max(0, Number(it.costo_unitario || 0)),
      0
    );
  }

  confirmarRecepcion(): void {
    const validos = this.itemsRecepcion.filter(it => Number(it.cantidad) > 0 && Number(it.costo_unitario) >= 0);
    if (validos.length === 0 || !this.pedido.id) {
      this.alertService.show('Debe existir al menos un producto con cantidad recibida mayor a cero', { duration: 3500, type: 'info' });
      return;
    }

    this.botonGuardarDirectiva.deshabilitarFormBoton();
    this.almacenService
      .recibirPedido(this.pedido.id, {
        fecha: this.fechaRecepcion ? moment(this.fechaRecepcion).format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'),
        nro_documento: this.nroDocumentoCompra.trim() || undefined,
        observacion: this.observacionRecepcion.trim() || undefined,
        detalles: validos.map(it => ({
          producto_id: it.producto_id,
          cantidad: Number(it.cantidad),
          costo_unitario: Number(it.costo_unitario)
        }))
      })
      .subscribe({
        next: res => {
          if (res.correcto) {
            this.dialogRef.close(res);
          } else {
            this.botonGuardarDirectiva.habilitarFormBoton();
            this.alertService.show(res.mensaje || 'No se pudo recepcionar el pedido', { duration: 4000, type: 'info' });
          }
        },
        error: () => {
          this.botonGuardarDirectiva.habilitarFormBoton();
          this.alertService.show('Error al recepcionar el pedido', { duration: 4000, type: 'error' });
        }
      });
  }
}

// ============================================================================
// VISTA PRINCIPAL: PEDIDOS DE ALMACÉN (/almacen/pedidos)
// ============================================================================
@Component({
  selector: 'app-almacen-pedidos',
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
  templateUrl: './almacen-pedidos.html',
  styleUrl: './almacen-pedidos.scss',
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }]
})
export class AlmacenPedidosComponent implements AfterViewInit {
  readonly dialog = inject(MatDialog);

  pedidos: InvPedidoModel[] = [];
  pedidoSeleccionado!: InvPedidoModel;
  proveedores: InvProveedorModel[] = [];
  productos: InvProductoModel[] = [];
  buttonEnabled = false;

  filtroEstado: 'TODOS' | EstadoPedidoType = 'TODOS';
  textoFiltro = '';

  displayedColumns: string[] = [
    'actions',
    'nro_documento',
    'proveedor_nombre',
    'fecha',
    'fecha_entrega',
    'total_items',
    'total_estimado',
    'estado',
    'detalle'
  ];
  dataSource: MatTableDataSource<InvPedidoModel> = new MatTableDataSource<InvPedidoModel>([]);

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
      pedidos: this.almacenService.listarPedidos(),
      proveedores: this.almacenService.listarProveedores(),
      productos: this.almacenService.listarProductos()
    }).subscribe({
      next: res => {
        this.proveedores = res.proveedores || [];
        this.productos = res.productos || [];
        this.actualizarDataSource(res.pedidos || []);
        this.buttonEnabled = true;
      },
      error: () => {
        this.alertService.show('Error al cargar los datos de pedidos', { duration: 3500, type: 'error' });
      }
    });
  }

  actualizarDataSource(lista: InvPedidoModel[]): void {
    this.pedidos = lista || [];
    this.aplicarFiltros();
  }

  filtrarPorEstado(estado: 'TODOS' | EstadoPedidoType): void {
    this.filtroEstado = estado;
    this.aplicarFiltros();
  }

  busqueda(textoBusqueda: string): void {
    this.textoFiltro = (textoBusqueda || '').trim().toLowerCase();
    this.aplicarFiltros();
  }

  private aplicarFiltros(): void {
    let filtrados = [...this.pedidos];
    if (this.filtroEstado !== 'TODOS') {
      filtrados = filtrados.filter(p => p.estado === this.filtroEstado);
    }
    if (this.textoFiltro) {
      filtrados = filtrados.filter(p => {
        const blob = `${p.nro_documento || ''} ${p.proveedor_nombre || ''} ${p.estado || ''} ${p.detalle || ''} ${p.compra_nro_documento || ''}`.toLowerCase();
        return blob.includes(this.textoFiltro);
      });
    }
    this.dataSource = new MatTableDataSource<InvPedidoModel>(filtrados);
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  contarPorEstado(estado: 'TODOS' | EstadoPedidoType): number {
    if (estado === 'TODOS') return this.pedidos.length;
    return this.pedidos.filter(p => p.estado === estado).length;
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
    const nuevo: InvPedidoModel = {
      proveedor_id: this.proveedores[0]?.id || 0,
      fecha: new Date().toISOString().slice(0, 10),
      fecha_entrega: null,
      detalle: '',
      detalles: []
    };
    const dialogRef = this.dialog.open(AlmacenPedidoFormComponent, {
      data: { pedido: nuevo, proveedores: this.proveedores, productos: this.productos },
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
        this.actualizarDataSource(data.pedidos);
        this.alertService.show('Orden de pedido registrada correctamente', { duration: 3000, type: 'success' });
      }
    });
  }

  mostrarEditar(item: InvPedidoModel): void {
    this.pedidoSeleccionado = { ...item };
    const dialogRef = this.dialog.open(AlmacenPedidoFormComponent, {
      data: { pedido: this.pedidoSeleccionado, proveedores: this.proveedores, productos: this.productos },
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
          this.actualizarDataSource(data.pedidos);
          this.alertService.show('Orden de pedido actualizada correctamente', { duration: 3000, type: 'success' });
        }
      }
      this.cambiarfondoFila('');
    });
  }

  aprobarPedido(item: InvPedidoModel): void {
    if (!item.id) return;
    this.almacenService.cambiarEstadoPedido(item.id, 'APROBADO').subscribe({
      next: res => {
        if (res.correcto) {
          const data = JSON.parse(res.dato);
          this.actualizarDataSource(data.pedidos);
          this.alertService.show(`Pedido ${item.nro_documento} aprobado`, { duration: 3000, type: 'success' });
        } else {
          this.alertService.show(res.mensaje || 'No se pudo aprobar el pedido', { duration: 3500, type: 'info' });
        }
      }
    });
  }

  anularPedido(item: InvPedidoModel): void {
    if (!item.id) return;
    this.almacenService.cambiarEstadoPedido(item.id, 'ANULADO', 'Anulado por usuario').subscribe({
      next: res => {
        if (res.correcto) {
          const data = JSON.parse(res.dato);
          this.actualizarDataSource(data.pedidos);
          this.alertService.show(`Pedido ${item.nro_documento} anulado`, { duration: 3000, type: 'info' });
        } else {
          this.alertService.show(res.mensaje || 'No se pudo anular el pedido', { duration: 3500, type: 'info' });
        }
      }
    });
  }

  abrirModalRecibirPedido(item: InvPedidoModel): void {
    this.pedidoSeleccionado = item;
    const dialogRef = this.dialog.open(AlmacenRecibirPedidoModalComponent, {
      data: { pedido: item },
      width: '98vw',
      maxWidth: '880px',
      disableClose: true
    });
    this.cambiarfondoFila('honeydew');
    dialogRef.afterClosed().subscribe(res => {
      if (res?.correcto) {
        const data = JSON.parse(res.dato);
        this.actualizarDataSource(data.pedidos);
        // Refrescar catálogo de productos para reflejar el nuevo stock tras la compra
        this.almacenService.listarProductos().subscribe(prods => (this.productos = prods || []));
        this.alertService.show('Pedido recepcionado: Compra y Kardex UEPS actualizados', { duration: 4000, type: 'success' });
      }
      this.cambiarfondoFila('');
    });
  }

  mostrarConfirmarEliminar(enterAnimationDuration: string, exitAnimationDuration: string, item: InvPedidoModel): void {
    this.pedidoSeleccionado = item;
    const dialogRef = this.dialog.open(ConfirmarEliminarComponent, {
      width: '250px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: item.id
    });
    this.cambiarfondoFila('MistyRose');
    dialogRef.afterClosed().subscribe(result => {
      if (result && item.id) {
        this.almacenService.eliminarPedido(item.id).subscribe({
          next: res => {
            if (res.correcto) {
              const data = JSON.parse(res.dato);
              this.actualizarDataSource(data.pedidos);
              this.alertService.show('Pedido eliminado correctamente', { duration: 3000, type: 'success' });
            } else {
              this.cambiarfondoFila('');
              this.alertService.show(res.mensaje || 'No se pudo eliminar el pedido', { duration: 4000, type: 'info' });
            }
          },
          error: () => {
            this.cambiarfondoFila('');
            this.alertService.show('Error al eliminar el pedido', { duration: 4000, type: 'error' });
          }
        });
      } else {
        this.cambiarfondoFila('');
      }
    });
  }

  verDocumentoPdf(item: InvPedidoModel): void {
    if (!item.id) return;
    this.almacenService.obtenerVoucherPedido(item.id).subscribe({
      next: (pdfBase64: string) => {
        if (pdfBase64) {
          this.dialog.open(PdfViewerComponent, {
            width: '92vw',
            maxWidth: '1200px',
            height: '92vh',
            panelClass: 'pdf-viewer-dialog',
            data: {
              pdf_base64: pdfBase64,
              titulo_documento: `Orden de Pedido #${item.nro_documento || item.id}`
            }
          });
        } else {
          this.alertService.show('No se pudo generar el documento PDF', { duration: 3000, type: 'warning' });
        }
      },
      error: () => {
        this.alertService.show('Error al obtener la Orden de Pedido en PDF', { duration: 3000, type: 'error' });
      }
    });
  }

  descargarDocumentoPdf(item: InvPedidoModel): void {
    if (!item.id) return;
    this.almacenService.obtenerVoucherPedido(item.id).subscribe({
      next: (pdfBase64: string) => {
        if (pdfBase64) {
          this.descargarPdfBase64(
            pdfBase64,
            `Orden_Pedido_${item.nro_documento || item.id}.pdf`,
            `Orden de Pedido #${item.nro_documento || item.id}`
          );
        } else {
          this.alertService.show('No se pudo generar el documento PDF', { duration: 3000, type: 'warning' });
        }
      },
      error: () => {
        this.alertService.show('Error al descargar la Orden de Pedido en PDF', { duration: 3000, type: 'error' });
      }
    });
  }

  private async descargarPdfBase64(pdfBase64: string, fileName: string, title: string): Promise<void> {
    try {
      const rawBase64 = (pdfBase64 || '').replace(/^data:application\/pdf;base64,/, '').replace(/\s+/g, '');
      const byteCharacters = atob(rawBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
      const isIOS =
        /iPad|iPhone|iPod/.test(ua) ||
        (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const nav: any = typeof navigator !== 'undefined' ? navigator : null;

      if (isIOS && nav && typeof nav.share === 'function') {
        const file = new File([blob], fileName, { type: 'application/pdf', lastModified: Date.now() });
        if (!nav.canShare || nav.canShare({ files: [file] })) {
          try {
            await nav.share({ files: [file], title });
            return;
          } catch (err: any) {
            if (err && err.name === 'AbortError') return;
          }
        }
      }

      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', fileName);
      if (isIOS) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (link.parentNode) document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }, 60000);
    } catch {
      this.alertService.show('Error al procesar la descarga del PDF', { duration: 3000, type: 'error' });
    }
  }

  private cambiarfondoFila(color: string): void {
    if (!this.pedidoSeleccionado?.id) return;
    document.querySelectorAll<HTMLElement>('#fila' + this.pedidoSeleccionado.id + ' td').forEach(celda => {
      celda.style.backgroundColor = color;
    });
  }
}
