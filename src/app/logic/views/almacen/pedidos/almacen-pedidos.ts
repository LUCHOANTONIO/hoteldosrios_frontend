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
  AlmacenProveedorFormComponent,
  AlmacenProveedoresCatalogoModalComponent,
  AlmacenSeleccionarProductoModalComponent
} from '../compras/almacen-compras';
import {
  InvDetallePedidoModel,
  InvPedidoModel,
  InvProductoModel,
  InvProveedorModel
} from '../../../models/almacen.model';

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

          <div class="col-12 col-md-6">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Fecha de Emisión</mat-label>
              <input matInput [matDatepicker]="picker_emision" [(ngModel)]="fechaEmisionObj" name="fecha" (click)="picker_emision.open()" required />
              <mat-datepicker-toggle matIconSuffix [for]="picker_emision"></mat-datepicker-toggle>
              <mat-datepicker #picker_emision></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="col-12">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Observaciones / Condiciones de Entrega</mat-label>
              <input matInput [(ngModel)]="pedido.detalle" name="detalle" maxlength="500" placeholder="Ej. Entregar en almacén central en horario de mañana..." />
            </mat-form-field>
          </div>
        </div>

        <!-- BARRA PARA AGREGAR PRODUCTOS -->
        <div class="bg-light border rounded p-2 mt-2 mb-2">
          <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-1">
            <span class="fw-bold text-dark" style="font-size: 13px;">Detalle de Productos Solicitados</span>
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

            <div class="col-6 col-md-3">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>Cantidad</mat-label>
                <input type="number" step="1" min="0.001" matInput [(ngModel)]="nuevaCantidad" [ngModelOptions]="{standalone: true}" />
              </mat-form-field>
            </div>

            <div class="col-6 col-md-3">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>P/U Ref. (Bs.)</mat-label>
                <input type="number" step="0.01" min="0" matInput [(ngModel)]="nuevoPuReferencial" [ngModelOptions]="{standalone: true}" />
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
                <th class="text-end">Subtotal</th>
                <th class="text-center">Quitar</th>
              </tr>
            </thead>
            <tbody>
              @if (pedido.detalles.length === 0) {
                <tr>
                  <td colspan="7" class="text-center py-3 text-muted">
                    Agregue productos desde el buscador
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
                <td colspan="5" class="text-end fw-bold">TOTAL ESTIMADO DEL PEDIDO (Bs.):</td>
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

  nuevoProductoId = 0;
  nuevoProductoTexto = '';
  nuevaCantidad = 1;
  nuevoPuReferencial = 0;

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
    const selRef = this.dialog.open(AlmacenSeleccionarProductoModalComponent, {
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
        subtotal: Number((cant * pu).toFixed(4))
      });
    }

    this.nuevaCantidad = 1;
    this.calcularTotal();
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
      fecha: this.fechaEmisionObj ? moment(this.fechaEmisionObj).format('YYYY-MM-DD') : moment().format('YYYY-MM-DD')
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
// MODAL: RECIBIR PEDIDO (VERIFICAR CANTIDADES, ADICIONAR PRODUCTOS Y GUARDAR COMO RECIBIDO)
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
    MatTooltipModule,
    BotonGuardarDirective,
    CdkDrag,
    CdkDragHandle
  ],
  template: `
    <form autocomplete="off" (ngSubmit)="confirmarRecepcion()" #f="ngForm">
      <h1 mat-dialog-title cdkDrag cdkDragRootElement=".cdk-overlay-pane" cdkDragHandle class="text-bg-dark dialog-header">
        RECIBIR PEDIDO {{ pedido.nro_documento }}
        <button mat-icon-button mat-dialog-close type="button">
          <mat-icon style="color:white">close</mat-icon>
        </button>
      </h1>

      <mat-dialog-content class="mat-typography px-3 pt-2">
        <div class="row g-2 mb-2">
          <div class="col-12 col-md-5">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Proveedor</mat-label>
              <input matInput [value]="pedido.proveedor_nombre || ''" readonly />
            </mat-form-field>
          </div>

          <div class="col-12 col-md-3">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Fecha</mat-label>
              <input matInput [matDatepicker]="picker_rec" [(ngModel)]="fechaRecepcion" name="fechaRecepcion" required />
              <mat-datepicker-toggle matIconSuffix [for]="picker_rec"></mat-datepicker-toggle>
              <mat-datepicker #picker_rec></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="col-12 col-md-4">
            <mat-form-field class="w-100" subscriptSizing="dynamic">
              <mat-label>Observación</mat-label>
              <input matInput [(ngModel)]="pedido.detalle" name="detalle" maxlength="500" />
            </mat-form-field>
          </div>
        </div>

        <div class="border rounded p-2 mb-2 bg-light">
          <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-1">
            <span class="fw-bold" style="font-size: 13px; color: #0b3c5d;">
              Verificar Cantidades Recibidas o Adicionar Productos
            </span>
          </div>

          <div class="row g-2 align-items-center">
            <div class="col-12 col-md-6">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>Adicionar Producto</mat-label>
                <input
                  matInput
                  readonly
                  [value]="nuevoProductoTexto"
                  placeholder="Buscar y seleccionar producto..."
                  (click)="abrirSelectorProducto()"
                  style="cursor: pointer;"
                />
                <button
                  mat-icon-button
                  matSuffix
                  type="button"
                  color="primary"
                  (click)="abrirSelectorProducto()"
                  matTooltip="Buscar producto"
                >
                  <mat-icon>search</mat-icon>
                </button>
              </mat-form-field>
            </div>

            <div class="col-6 col-md-2">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>Cantidad</mat-label>
                <input matInput type="number" step="1" min="0.001" [(ngModel)]="nuevaCantidad" name="nuevaCantidad" />
              </mat-form-field>
            </div>

            <div class="col-6 col-md-3">
              <mat-form-field class="w-100" subscriptSizing="dynamic">
                <mat-label>P/U Ref. (Bs.)</mat-label>
                <input matInput type="number" step="0.01" min="0" [(ngModel)]="nuevoPuReferencial" name="nuevoPuReferencial" />
              </mat-form-field>
            </div>

            <div class="col-12 col-md-1 d-flex justify-content-end">
              <button
                mat-mini-fab
                type="button"
                class="bg-success text-black"
                (click)="agregarItem()"
                matTooltip="Adicionar producto al pedido"
              >
                <mat-icon>add</mat-icon>
              </button>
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
                <th style="width: 130px;" class="text-end">Cantidad</th>
                <th style="width: 140px;" class="text-end">P/U Ref. (Bs.)</th>
                <th class="text-end">Subtotal</th>
                <th class="text-center">Quitar</th>
              </tr>
            </thead>
            <tbody>
              @if (pedido.detalles.length === 0) {
                <tr>
                  <td colspan="7" class="text-center py-3 text-muted">
                    No hay productos en el pedido. Adicione al menos un producto.
                  </td>
                </tr>
              }
              @for (it of pedido.detalles; track $index) {
                <tr>
                  <td>{{ it.producto_sku }}</td>
                  <td class="fw-semibold">{{ it.producto_nombre }}</td>
                  <td>{{ it.unidad_medida }}</td>
                  <td>
                    <input
                      type="number"
                      step="1"
                      min="0.001"
                      class="form-control form-control-sm text-end"
                      [(ngModel)]="it.cantidad"
                      [ngModelOptions]="{standalone: true}"
                      (ngModelChange)="recalcularFila(it)"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      class="form-control form-control-sm text-end"
                      [(ngModel)]="it.pu_referencial"
                      [ngModelOptions]="{standalone: true}"
                      (ngModelChange)="recalcularFila(it)"
                    />
                  </td>
                  <td class="text-end fw-bold">{{ (it.cantidad * it.pu_referencial) | number:'1.2-2' }}</td>
                  <td class="text-center">
                    <button mat-icon-button type="button" class="text-danger" (click)="quitarItem($index)" matTooltip="Quitar producto">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
            <tfoot class="bg-light">
              <tr>
                <td colspan="5" class="text-end fw-bold">TOTAL PEDIDO RECIBIDO (Bs.):</td>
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
          <mat-icon class="d-none"><mat-spinner diameter="18"></mat-spinner></mat-icon>Guardar y Recibir Pedido
        </button>
      </mat-dialog-actions>
    </form>
  `
})
export class AlmacenRecibirPedidoModalComponent {
  @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective;
  readonly dialog = inject(MatDialog);

  pedido: InvPedidoModel;
  productos: InvProductoModel[] = [];
  fechaRecepcion: any = moment();

  nuevoProductoId = 0;
  nuevoProductoTexto = '';
  nuevaCantidad = 1;
  nuevoPuReferencial = 0;

  constructor(
    public dialogRef: MatDialogRef<AlmacenRecibirPedidoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { pedido: InvPedidoModel; productos: InvProductoModel[] },
    private almacenService: AlmacenService,
    private alertService: AlertService
  ) {
    this.pedido = {
      ...data.pedido,
      detalles: (data.pedido.detalles || []).map(d => ({ ...d }))
    };
    this.productos = [...(data.productos || [])];
    this.fechaRecepcion = data.pedido.fecha ? moment(data.pedido.fecha) : moment();

    if (this.productos.length > 0 && this.productos[0].id) {
      this.onProductoChange(this.productos[0].id);
    }
  }

  abrirSelectorProducto(): void {
    const selRef = this.dialog.open(AlmacenSeleccionarProductoModalComponent, {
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
        subtotal: Number((cant * pu).toFixed(4))
      });
    }

    this.nuevaCantidad = 1;
    this.calcularTotal();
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

  confirmarRecepcion(): void {
    if (!this.pedido.id) return;
    if (this.pedido.detalles.length === 0) {
      this.alertService.show('El pedido debe tener al menos un producto', { duration: 3500, type: 'info' });
      return;
    }
    const hayInvalido = this.pedido.detalles.some(d => Number(d.cantidad) <= 0 || Number(d.pu_referencial) < 0);
    if (hayInvalido) {
      this.alertService.show('Verifique que todas las cantidades sean mayores a cero', { duration: 3500, type: 'info' });
      return;
    }

    this.botonGuardarDirectiva.deshabilitarFormBoton();

    const payload: InvPedidoModel = {
      ...this.pedido,
      estado_pedido_id: 2,
      fecha: this.fechaRecepcion ? moment(this.fechaRecepcion).format('YYYY-MM-DD') : moment().format('YYYY-MM-DD')
    };

    this.almacenService.actualizarPedido(this.pedido.id, payload).subscribe({
      next: res => {
        if (res.correcto) {
          this.dialogRef.close(res);
        } else {
          this.botonGuardarDirectiva.habilitarFormBoton();
          this.alertService.show(res.mensaje || 'No se pudo recibir el pedido', { duration: 4000, type: 'info' });
        }
      },
      error: () => {
        this.botonGuardarDirectiva.habilitarFormBoton();
        this.alertService.show('Error al recibir el pedido', { duration: 4000, type: 'error' });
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

  textoFiltro = '';

  displayedColumns: string[] = [
    'actions',
    'nro_documento',
    'proveedor_nombre',
    'fecha',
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

  busqueda(textoBusqueda: string): void {
    this.textoFiltro = (textoBusqueda || '').trim().toLowerCase();
    this.aplicarFiltros();
  }

  private aplicarFiltros(): void {
    let filtrados = [...this.pedidos];
    if (this.textoFiltro) {
      filtrados = filtrados.filter(p => {
        const blob = `${p.nro_documento || ''} ${p.proveedor_nombre || ''} ${p.estado_descripcion || p.estado || ''} ${p.detalle || ''} ${p.compra_nro_documento || ''}`.toLowerCase();
        return blob.includes(this.textoFiltro);
      });
    }
    this.dataSource = new MatTableDataSource<InvPedidoModel>(filtrados);
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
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
      estado_pedido_id: 1,
      fecha: new Date().toISOString().slice(0, 10),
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

  recibirPedido(item: InvPedidoModel): void {
    this.pedidoSeleccionado = item;
    const dialogRef = this.dialog.open(AlmacenRecibirPedidoModalComponent, {
      data: { pedido: item, productos: this.productos },
      width: '98vw',
      maxWidth: '940px',
      disableClose: true
    });
    this.cambiarfondoFila('honeydew');
    dialogRef.afterClosed().subscribe(res => {
      if (res?.correcto) {
        const data = JSON.parse(res.dato);
        this.actualizarDataSource(data.pedidos);
        this.alertService.show(`Pedido ${item.nro_documento} verificado y marcado como Recibido`, { duration: 3500, type: 'success' });
      }
      this.cambiarfondoFila('');
    });
  }

  anularPedido(item: InvPedidoModel): void {
    if (!item.id) return;
    this.almacenService.cambiarEstadoPedido(item.id, 3).subscribe({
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
