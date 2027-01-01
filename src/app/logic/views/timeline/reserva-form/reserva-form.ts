//MODELS
import { ReservaModel } from '../../../models/reserva.model';
import { TipoDocumentoModel } from '../../../../base/models/tipodocumento.model';
import { PaisModel } from '../../../models/pais.model';
import { HuespedModel } from '../../../models/huesped.model';
import { MotivoModel } from '../../../models/motivo.model';
import { TipoHuespedModel } from '../../../models/tipo_huesped.model';
import { CanalReservaModel } from '../../../models/canal_reserva.model';
import { HabitacionModel } from '../../../models/habitacion.model';
import { ProductoModel } from '../../../models/producto.model';
import { TransaccionModel } from '../../../models/transaccion.model';
import { EstadoCivilModel } from '../../../../base/models/estadocivil.model';
import { CategoriaModel } from '../../../models/categoria.model';
import { TipoHabitacionModel } from '../../../models/tipo_habitacion.model';
import { BusModel } from '../../../models/bus.model';

//COMPONENT
import { HuespedFormComponent } from '../huesped-form/huesped-form';
import { TransaccionFormComponent } from '../transaccion-form/transaccion-form';
import { PagoFormComponent } from '../pago-form/pago-form';
import { NotaFormComponent } from '../nota-form/nota-form';
import { BitacoraFormComponent } from '../bitacora-form/bitacora-form';
import { ConfirmarEliminarComponent } from '../../../../base/shared/views/confirmar-eliminar/confirmar-eliminar';
import { PdfViewerComponent } from '../../../shared/views/pdf-viewer/pdf-viewer';
import { SelectSearchComponent } from '../../../../base/shared/views/select-search/select-search';
import { CatalogoProductoModalComponent, CatalogoItemResultado } from '../catalogo-producto-modal/catalogo-producto-modal';

//DATA PICKER
import { MatDatepickerModule } from '@angular/material/datepicker'; //Para fecha desplegable

//Moment
import moment from 'moment';

//SERVICES
import { ReservaService } from '../../../services/reserva.service';
import { AlertService } from '../../../../base/services/local/alert.service';
import { PersonaService } from '../../../../base/services/persona.service';
import { DocumentoService } from '../../../services/documento.service';
import { BalanceService } from '../../../services/balance.service';
import { ComunicacionService } from '../../../services/local/comunicacion.service';
import { TransaccionService } from '../../../services/transaccion.service';
import { PermisoService } from '../../../../base/services/permiso.service';
import { CategoriaService } from '../../../services/categoria.service';
import { MovimientoService } from '../../../services/movimiento.service';
import { BusService } from '../../../services/bus.service';

//ANGULAR MATERIAL
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';

//DIRECTIVAS
import { PreventEnterSubmitDirective } from '../../../../base/shared/directives/prevent-enter-submit.directive';
import { PreventEnterSelectDirective } from '../../../../base/shared/directives/prevent-enter-select.directive';
import { AnimarPerderFocoDirective } from '../../../../base/shared/directives/animar-perder-foco.directive';
import { BotonGuardarDirective } from '../../../../base/shared/directives/boton-guardar.directive';

//VARIOS
import { Component, Inject, ChangeDetectorRef, ViewChild, ElementRef, effect, signal } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { forkJoin } from 'rxjs';
import { ConfirmarComponent } from '../../../shared/views/confirmar/confirmar';
import { FormaPagoModel } from '../../../models/forma_pago.model';

//DATA TABLE
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';

//MENU OPCIONES
import { MatMenuModule } from '@angular/material/menu';

//ANGULAR MATERIAL
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-reserva-form',
  standalone: true,
  imports: [
    // Angular Material Modules
    MatTabsModule,
    MatMenuModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    // Angular Modules
    CommonModule,
    FormsModule,
    // CDK Modules
    CdkDrag,
    CdkDragHandle,
    // Directives
    PreventEnterSubmitDirective,
    PreventEnterSelectDirective,
    AnimarPerderFocoDirective,
    BotonGuardarDirective,
    // Components
    HuespedFormComponent,
    TransaccionFormComponent,
    PagoFormComponent,
    NotaFormComponent,
    BitacoraFormComponent,
    MatAutocompleteModule,
    MatTableModule,
    MatCheckboxModule,
    MatDatepickerModule,
    SelectSearchComponent,
  ],

  templateUrl: './reserva-form.html',
  styleUrls: ['./reserva-form.scss']
})
export class ReservaFormComponent {
  @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective;
  @ViewChild(PagoFormComponent) pagoFormComponent: PagoFormComponent;
  @ViewChild(BitacoraFormComponent) bitacoraFormComponent: BitacoraFormComponent;
  @ViewChild('cboHabitacion') cboHabitacion: any;
  @ViewChild('cboCanalReserva') cboCanalReserva: any;
  @ViewChild('cboTipoDocId') cboTipoDocId: any;
  @ViewChild('cboFormaPagoAnticipo') cboFormaPagoAnticipo: any;
  @ViewChild('txtAnticipo') txtAnticipo!: ElementRef<HTMLInputElement>;
  @ViewChild('anticipoModel') anticipoModel!: NgModel;

  items: any;
  groups: any;
  reservas: any[] = [];
  habitaciones: HabitacionModel[] = [];
  forma_pagos: FormaPagoModel[] = [];
  forma_pagos_servicio: FormaPagoModel[] = [];
  productos: ProductoModel[] = [];
  tipo_documentos: TipoDocumentoModel[] = [];
  estado_civil: EstadoCivilModel[] = [];
  paises: PaisModel[] = [];
  motivos: MotivoModel[] = [];
  tipo_habitaciones: TipoHabitacionModel[] = [];
  tipo_huespedes: TipoHuespedModel[] = [];
  huespedes: HuespedModel[] = [];
  canal_reservas: CanalReservaModel[] = [];
  busesDisponibles: BusModel[] = [];
  reserva: ReservaModel = new ReservaModel();
  balance: any; //Variable signal cargado desde constructor  

  //Flag Visible or Disabled
  btnVisibleCheckIn: boolean = false;
  btnVisibleCheckOut: boolean = false;
  btnVisibleCancelReserva: boolean = true;
  btnVisibleSaveReserva: boolean = true;
  btnDeleteReserva: boolean = false;
  mnuVisibleOpciones: boolean = false;
  isDisabled: boolean = false;
  isEditReserva: boolean = false;
  isVisibleTabs: boolean = false;
  isVisibleServiciosExtra: boolean = false;
  is_externo: boolean = false;

  // Tipo de Reserva: individual o grupal
  tipo_reserva: 'individual' | 'grupal' = 'individual';
  selectedHabitaciones: number[] = [];

  //Comprobante              
  dialogVoucherRef: any;

  // Comprobante de Pago (Imagen)
  comprobanteFile: File | null = null;
  comprobantePreviewUrl: string | null = null;
  comprobanteNombre: string = '';
  mostrarComprobanteModal: boolean = false;
  eliminarComprobanteFlag: boolean = false;
  notasPendientes: string[] = [];

  // Informacion de Pago Registrado y selección dinámica RESUMEN / DATOS PAGO
  selectedPagoKeys: string[] = [];
  pagoSeleccionManual: boolean = false;
  pagoEditInicializado: boolean = false;
  pagoModificadoEnEdicion: boolean = false;
  pagoRegistradoInfo: {
    id?: number | null;
    forma_pago_id?: number | null;
    forma_pago_desc?: string;
    detalle?: string;
    monto?: number;
  } = {};

  //Variable Signals
  updateGroupsSignal = signal<number | null>(null);
  private triggerEstadoReserva = signal<number>(Date.now());

  //Vaariables para Transaccion    
  displayedColumnsTransaccion: string[] = ['accion', 'descripcion', 'cantidad', 'precio_unitario', 'total'];
  dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
  @ViewChild(MatPaginator) paginator: MatPaginator;
  transaccion: TransaccionModel = new TransaccionModel();
  nuevoServicio: TransaccionModel = new TransaccionModel();
  categorias: CategoriaModel[] = [];
  productos_filtrados: ProductoModel[] = [];
  isProcessingServicio: boolean = false;
  isSearchingDni: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<ReservaFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog,
    private reservaService: ReservaService,
    private personaService: PersonaService,
    private alertService: AlertService,
    private documentoService: DocumentoService,
    private balanceService: BalanceService,
    private transaccionService: TransaccionService,
    private comunicacionService: ComunicacionService,
    private permisoService: PermisoService,
    private categoriaService: CategoriaService,
    private transaccionPagoService: MovimientoService,
    private busService: BusService,
    private cdr: ChangeDetectorRef
  ) {
    // Asignación de datos desde el objeto 'data'
    this.items = data.items;
    this.updateGroupsSignal = data.updateGroupsSignal;
    this.habitaciones = data.habitaciones;
    this.forma_pagos = data.forma_pagos;
    this.forma_pagos_servicio = [...data.forma_pagos];
    this.productos = data.productos;
    this.tipo_documentos = data.tipo_documentos;
    this.estado_civil = data.estado_civil;
    this.reserva = data.reserva;
    this.paises = data.paises;
    this.tipo_huespedes = data.tipo_huespedes;
    this.motivos = data.motivos;
    this.canal_reservas = data.canal_reservas;
    this.tipo_habitaciones = data.tipo_habitaciones || [];
    this.reservas = data.reservas || [];
    this.is_externo = data.is_externo === true;

    // Configuración de suscripciones y servicios
    this.dialogRef.backdropClick().subscribe(x => { });
    this.balance = this.balanceService.balance;
    if (data.balance) {
      this.balance.set(data.balance);
    }

    // Lógica condicional de inicialización
    if (this.isFullDay()) {
      this.reserva.fecha_fin = this.reserva.fecha_ini;
    }
    if (this.reserva.id > 0) {
      this.cargarDatosTransaccion(this.reserva.id);
      this.cargarDatosPagos(this.reserva.id);
      if (!this.is_externo) {
        this.btnVisibleCheckIn = true;
        this.btnVisibleCheckOut = true;
      }
    }

    let inicializadoSyncPago = false;
    effect(() => {
      const sync = this.comunicacionService.loadPagoSignal();
      if (!inicializadoSyncPago) {
        inicializadoSyncPago = true;
        return;
      }
      if (sync.reserva_id !== null && sync.origen !== 'reserva-form') {
        if (this.reserva && Number(this.reserva.id) === Number(sync.reserva_id)) {
          if (Array.isArray(sync.transacciones)) {
            this.reserva.transacciones = sync.transacciones as TransaccionModel[];
            this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
            this.sincronizarSeleccionPagoTrasCambioCargos();
          }
          if (Array.isArray(sync.pagos) || sync.balance) {
            this.aplicarDatosPagos(sync.pagos, sync.balance, true);
          } else {
            this.cargarDatosPagos(this.reserva.id, false, true);
          }
        }
      }
    });

    effect(() => {
      this.triggerEstadoReserva(); // Disparador reactivo para cuando hay cambio de estado_reserva_id   
      let permisos = this.permisoService.permisos();
      if (this.reserva.estado_reserva_id != 1) {
        if (permisos.length > 0) {
          this.btnDeleteReserva = permisos.find(p => p.nombre == 'Eliminar Reserva') ? true : false;
        }
      } else {
        this.btnDeleteReserva = true;
      }
    });
  }

  ngOnInit(): void {
    if (this.reserva) {
      if (!this.reserva.id || this.reserva.id <= 0) {
        if (!this.reserva.cantidad_adulto || this.reserva.cantidad_adulto <= 0) {
          this.reserva.cantidad_adulto = 1;
        }
        this.reserva.precio_unit_adulto = Number(this.reserva.precio_unit_adulto) || 0;
        if (this.reserva.cantidad_ninio === undefined || this.reserva.cantidad_ninio === null) {
          this.reserva.cantidad_ninio = 0;
        }
        this.reserva.precio_unit_ninio = Number(this.reserva.precio_unit_ninio) || 0;
        this.reserva.total = 0;
        this.reserva.anticipo = null as any;
        this.reserva.detalle_anticipo = '';
      } else {
        this.normalizarPreciosReserva();
        if (this.reserva.anticipo !== undefined && this.reserva.anticipo !== null) {
          const montoInicial = Number(this.reserva.anticipo) || 0;
          const fpId = this.reserva.forma_pago_id || null;
          const fpDesc = (this.reserva as any).forma_pago_desc || (fpId ? (this.forma_pagos?.find(f => f.id === fpId)?.descripcion || '') : '');
          this.pagoRegistradoInfo = {
            id: null,
            forma_pago_id: fpId,
            forma_pago_desc: fpDesc,
            detalle: this.reserva.detalle_anticipo || '',
            monto: Number(montoInicial.toFixed(2))
          };
        }
        // Limpiar DATOS PAGO para nuevos pagos adicionales (lo ya pagado se muestra en la tabla RESUMEN)
        this.reserva.anticipo = null as any;
        this.reserva.forma_pago_id = null as any;
        this.reserva.detalle_anticipo = '';
        this.selectedPagoKeys = [];
        this.pagoSeleccionManual = false;
      }

      if (this.isFullDay()) {
        this.reserva.fecha_fin = this.reserva.fecha_ini;
      }
      this.reserva.bus_id = this.reserva.bus_id ? Number(this.reserva.bus_id) : null;
      this.cargarDisponibilidadBuses();
      this.calcularTotal();

      if (!this.reserva.id || this.reserva.id <= 0) {
        this.reserva.forma_pago_id = null as any;
      }

      if (this.reserva.id > 0) {
        if (this.reserva.comprobante_pago_base64) {
          this.comprobantePreviewUrl = this.reserva.comprobante_pago_base64;
        }
        if (this.reserva.comprobante_pago) {
          this.comprobanteNombre = this.reserva.comprobante_pago;
        }
        let habitacionIds: number[] = [];

        // 1. Si viene habitacion_ids desde backend (getAllReservaById)
        if (this.reserva.habitacion_ids && this.reserva.habitacion_ids.length > 0) {
          habitacionIds = this.reserva.habitacion_ids.map(id => Number(id));
        }

        // 2. Si es grupal por grupo_id y no tenemos la lista completa aún, buscar en this.reservas de timeline
        if (this.reserva.grupo_id && habitacionIds.length <= 1 && this.reservas && this.reservas.length > 0) {
          const matchedHabs = this.reservas
            .filter((r: any) => r.grupo_id == this.reserva.grupo_id)
            .map((r: any) => Number(r.habitacion_id));
          if (matchedHabs.length > 0) {
            habitacionIds = [...new Set([...habitacionIds, ...matchedHabs])];
          }
        }

        const isGrupal = !!this.reserva.grupo_id || habitacionIds.length > 1;

        if (isGrupal) {
          this.tipo_reserva = 'grupal';
          this.reserva.is_grupal = true;
          this.selectedHabitaciones = habitacionIds.length > 0
            ? habitacionIds
            : [Number(this.reserva.habitacion_id)];
          this.reserva.habitacion_ids = [...this.selectedHabitaciones];
        } else {
          this.tipo_reserva = 'individual';
          this.reserva.is_grupal = false;
          this.selectedHabitaciones = [Number(this.reserva.habitacion_id)];
          this.reserva.habitacion_ids = [...this.selectedHabitaciones];
        }
        setTimeout(() => {
          if (this.is_externo) {
            this.isDisabled = false;
            this.isEditReserva = true;
            this.btnVisibleSaveReserva = true;
            this.btnVisibleCancelReserva = true;
            this.btnVisibleCheckIn = false;
            this.btnVisibleCheckOut = false;
            this.mnuVisibleOpciones = false;
          } else {
            this.isDisabled = true;
            this.mnuVisibleOpciones = true;
            this.btnVisibleCancelReserva = false;
            this.btnVisibleSaveReserva = false;
            this.isVisibleTabs = true;
          }
          this.cdr.detectChanges(); //Con esto se corrigio el error ExpressionChangedAfterItHasBeenCheckedError
        });
      } else {
        this.tipo_reserva = 'individual';
        this.reserva.is_grupal = false;
        this.selectedHabitaciones = this.reserva.habitacion_id ? [Number(this.reserva.habitacion_id)] : [];
        this.reserva.habitacion_ids = [...this.selectedHabitaciones];
      }

      // En tu ngOnInit o donde cargues los datos de la reserva
      if (!this.reserva.canal_reserva_id) {
        this.reserva.canal_reserva_id = (this.canal_reservas && this.canal_reservas.length > 0) ? this.canal_reservas[0].id : 1;
      }

      if (!this.reserva.pais_procedencia_id) {
        this.reserva.pais_procedencia_id = 1;
      }

      if (!this.reserva.nacionalidad_id) {
        this.reserva.nacionalidad_id = 1;
      }
    }

    this.productos_filtrados = [...this.productos];
    this.categoriaService.listar().subscribe({
      next: (res: any) => {
        if (Array.isArray(res)) {
          this.categorias = res;
        } else if (res && Array.isArray(res.categorias)) {
          this.categorias = res.categorias;
        } else if (res && res.dato) {
          try {
            this.categorias = typeof res.dato === 'string' ? JSON.parse(res.dato) : res.dato;
          } catch {
            this.categorias = [];
          }
        }
        this.filtrarProductos();
      }
    });
    this.inicializarNuevoServicio();
    if (!this.reserva.transacciones) {
      this.reserva.transacciones = [];
    }
    this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
    this.isVisibleServiciosExtra = (this.reserva.transacciones && this.reserva.transacciones.length > 0) ? true : false;
  }

  toggleServiciosExtra(): void {
    this.isVisibleServiciosExtra = !this.isVisibleServiciosExtra;
  }

  getHabitacionActual(): HabitacionModel | undefined {
    const habitacionId = this.reserva?.habitacion_id || (this.selectedHabitaciones && this.selectedHabitaciones[0]);
    if (!habitacionId || !this.habitaciones) return undefined;
    return this.habitaciones.find(h => Number(h.id) === Number(habitacionId));
  }

  get tipoCamping(): TipoHabitacionModel | undefined {
    return this.tipo_habitaciones.find(th =>
      th.codigo?.toUpperCase() === 'CAMP' ||
      th.descripcion?.trim().toUpperCase() === 'CAMPING'
    );
  }

  get tipoFullDay(): TipoHabitacionModel | undefined {
    return this.tipo_habitaciones.find(th =>
      th.codigo?.toUpperCase() === 'FULL' ||
      th.descripcion?.trim().toUpperCase() === 'FULL DAY'
    );
  }

  isCamping(habitacion?: HabitacionModel): boolean {
    const hab = habitacion || this.getHabitacionActual();
    if (!hab) {
      if (this.selectedHabitaciones && this.selectedHabitaciones.length > 0 && this.habitaciones) {
        return this.habitaciones.some(h => this.selectedHabitaciones.some(id => Number(id) === Number(h.id)) && this.isCamping(h));
      }
      return false;
    }
    if (this.tipoCamping && Number(hab.tipo_habitacion_id) === Number(this.tipoCamping.id)) {
      return true;
    }
    const tipo = (hab.tipo_habitacion || '').trim().toUpperCase();
    return tipo === 'CAMPING' || (this.tipoCamping && tipo === this.tipoCamping.descripcion?.trim().toUpperCase());
  }

  isFullDay(habitacion?: HabitacionModel): boolean {
    if ((this.reserva as any)?.is_full_day) return true;
    const hab = habitacion || this.getHabitacionActual();
    if (!hab) {
      if (this.selectedHabitaciones && this.selectedHabitaciones.length > 0 && this.habitaciones) {
        return this.habitaciones.some(h => this.selectedHabitaciones.some(id => Number(id) === Number(h.id)) && this.isFullDay(h));
      }
      return false;
    }
    if (this.tipoFullDay && Number(hab.tipo_habitacion_id) === Number(this.tipoFullDay.id)) {
      return true;
    }
    const tipo = (hab.tipo_habitacion || '').trim().toUpperCase();
    return tipo === 'FULL DAY' || (this.tipoFullDay && tipo === this.tipoFullDay.descripcion?.trim().toUpperCase());
  }

  isFullDayOrCamping(): boolean {
    return this.isFullDay() || this.isCamping();
  }

  getHabitacionesSelect(): HabitacionModel[] {
    if (!this.habitaciones || this.habitaciones.length === 0) return [];
    if (this.isFullDay()) {
      return this.habitaciones.filter(h => this.isFullDay(h));
    }
    if (this.isCamping()) {
      return this.habitaciones.filter(h => this.isCamping(h));
    }
    return this.habitaciones.filter(h => !this.isFullDay(h) && !this.isCamping(h));
  }

  cargarDisponibilidadBuses(): void {
    const fechaStr = this.reserva?.fecha_ini
      ? moment(this.reserva.fecha_ini).format('YYYY-MM-DD')
      : moment().format('YYYY-MM-DD');
    const excluirId = (this.reserva?.id && Number(this.reserva.id) > 0) ? Number(this.reserva.id) : null;

    this.busService.disponibilidad(fechaStr, excluirId).subscribe({
      next: (buses) => {
        this.busesDisponibles = Array.isArray(buses) ? buses : [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.busesDisponibles = [];
      }
    });
  }

  onFechaIniBusChange(): void {
    if (this.isFullDay()) {
      this.reserva.fecha_fin = this.reserva.fecha_ini;
    }
    this.cargarDisponibilidadBuses();
  }

  getTotalPasajerosReserva(): number {
    const cantAdulto = Number(this.reserva?.cantidad_adulto) || 0;
    const cantNinio = Number(this.reserva?.cantidad_ninio) || 0;
    const total = cantAdulto + cantNinio;
    return total > 0 ? total : 1;
  }

  getDisponiblesBus(bus: BusModel): number {
    if (!bus) return 0;
    if (bus.disponibles !== undefined && bus.disponibles !== null) {
      return Number(bus.disponibles);
    }
    return Number(bus.cantidad) || 0;
  }

  getDisponiblesValidacionBus(bus: BusModel): number {
    if (!bus) return 0;
    if (bus.disponibles_edicion !== undefined && bus.disponibles_edicion !== null) {
      return Number(bus.disponibles_edicion);
    }
    return this.getDisponiblesBus(bus);
  }

  getFechaBusFormato(): string {
    return this.reserva?.fecha_ini ? moment(this.reserva.fecha_ini).format('DD/MM/YYYY') : '';
  }

  getBusSeleccionado(): BusModel | undefined {
    if (!this.reserva?.bus_id) return undefined;
    return this.busesDisponibles.find(b => Number(b.id) === Number(this.reserva.bus_id));
  }

  isBusOptionDisabled(bus: BusModel): boolean {
    if (!bus) return true;
    if (this.reserva?.bus_id && Number(this.reserva.bus_id) === Number(bus.id)) {
      return false;
    }
    return this.getDisponiblesValidacionBus(bus) < this.getTotalPasajerosReserva();
  }

  excedeCapacidadBusSeleccionado(): boolean {
    const bus = this.getBusSeleccionado();
    if (!bus) return false;
    return this.getTotalPasajerosReserva() > this.getDisponiblesValidacionBus(bus);
  }

  onBusChange(busId: number | null): void {
    if (!busId) {
      this.reserva.bus_id = null;
      return;
    }
    if (!this.validarCapacidadBusSeleccionado()) {
      setTimeout(() => {
        this.reserva.bus_id = null;
        this.cdr.detectChanges();
      });
    }
  }

  validarCapacidadBusSeleccionado(): boolean {
    if (!this.reserva?.bus_id) {
      return true;
    }
    const bus = this.getBusSeleccionado();
    if (!bus) {
      return true;
    }
    const disponibles = this.getDisponiblesValidacionBus(bus);
    const pasajeros = this.getTotalPasajerosReserva();
    if (disponibles <= 0) {
      const fechaFmt = this.getFechaBusFormato();
      this.alertService.show(
        `El ${bus.descripcion} ya está lleno para el ${fechaFmt}.`,
        { duration: 6000, type: 'warning' }
      );
      return false;
    }
    if (pasajeros > disponibles) {
      const fechaFmt = this.getFechaBusFormato();
      this.alertService.show(
        `El ${bus.descripcion} no tiene capacidad suficiente para el ${fechaFmt}. Disponibles: ${disponibles}, Solicitados: ${pasajeros}.`,
        { duration: 6000, type: 'warning' }
      );
      return false;
    }
    return true;
  }

  getLabelHabitacion(): string {
    if (this.isCamping()) return this.tipoCamping?.descripcion || 'Camping';
    if (this.isFullDay()) return this.tipoFullDay?.descripcion || 'Servicio / Área';
    return 'Habitación';
  }

  getHabitacionActualBadge(): string {
    const hab = this.getHabitacionActual();
    if (hab) {
      if (this.isFullDay(hab) || this.isCamping(hab)) {
        return (hab.descripcion || hab.nro_habitacion || '').trim();
      }
      const nro = String(hab.nro_habitacion || '').trim();
      if (nro) return `Hab. ${nro}`;
      return (hab.descripcion || '').trim();
    }
    const fallbackNro = String((this.reserva as any)?.nro_habitacion || '').trim();
    if (fallbackNro) {
      return `Hab. ${fallbackNro}`;
    }
    return '';
  }

  getLabelHabitacionesMulti(): string {
    if (this.isCamping()) return `${this.tipoCamping?.descripcion || 'Camping'} (Selección Múltiple)`;
    if (this.isFullDay()) return `${this.tipoFullDay?.descripcion || 'Servicio / Área'} (Selección)`;
    return 'Habitaciones (Selección Múltiple)';
  }

  getNombreHabitacion(x: HabitacionModel): string {
    if (!x) return '';
    if (this.isFullDay(x) || this.isCamping(x)) return x.descripcion;
    return `${x.nro_habitacion} ${x.descripcion}`;
  }

  getNombreHabitacionMulti(x: HabitacionModel): string {
    if (!x) return '';
    if (this.isFullDay(x) || this.isCamping(x)) return x.descripcion;
    return `Hab. ${x.nro_habitacion} - ${x.descripcion}`;
  }

  getPlaceholderGrupo(): string {
    if (this.isFullDay()) return 'Ej: Empresa X / Delegación / Familia';
    if (this.isCamping()) return 'Ej: Grupo Scout / Familia Gómez';
    return 'Ej: Familia Gómez / Delegación';
  }

  getModalidadSubtitle(): string {
    if (this.isFullDay()) return 'Seleccione si la reserva es individual o grupal';
    if (this.isCamping()) return 'Seleccione individual o grupal (múltiples campings)';
    return 'Seleccione individual o grupal (múltiples habitaciones)';
  }

  //Begin: Filtrar habitacion
  changeHabitacion(event: any): void {
    const selectedId = event.value;
    const selectedHabitacion = this.habitaciones.find(h => h.id === selectedId);
    if (selectedHabitacion) {
      if (this.isFullDay(selectedHabitacion)) {
        this.reserva.fecha_fin = this.reserva.fecha_ini;
      }
      if (!this.reserva.cantidad_adulto || this.reserva.cantidad_adulto <= 0) {
        this.reserva.cantidad_adulto = 1;
      }
      if (this.reserva.precio_unit_adulto === undefined || this.reserva.precio_unit_adulto === null) {
        this.reserva.precio_unit_adulto = 0;
      }
      if (this.reserva.cantidad_ninio === undefined || this.reserva.cantidad_ninio === null) {
        this.reserva.cantidad_ninio = 0;
      }
      if (this.reserva.precio_unit_ninio === undefined || this.reserva.precio_unit_ninio === null) {
        this.reserva.precio_unit_ninio = 0;
      }
      this.calcularTotal();
    }
  }
  //End: Filtrar habitacion   

  //Begin: Metodos para Reserva Grupal
  getLabelSeleccionadasPanel(): string {
    if (this.isCamping()) return `${this.tipoCamping?.descripcion || 'Campings'} Seleccionados`;
    if (this.isFullDay()) return `${this.tipoFullDay?.descripcion || 'Servicios / Áreas'} Seleccionados`;
    return 'Habitaciones Seleccionadas';
  }

  getSelectedHabitacionesObjects(): HabitacionModel[] {
    if (!this.selectedHabitaciones || this.selectedHabitaciones.length === 0 || !this.habitaciones) {
      return [];
    }
    return this.habitaciones.filter(h =>
      this.selectedHabitaciones.some(id => Number(id) === Number(h.id))
    );
  }

  isHabitacionPrincipal(habId: number): boolean {
    return Number(habId) === Number(this.reserva?.habitacion_id);
  }

  removeHabitacionSeleccionada(habId: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.isDisabled) return;
    this.selectedHabitaciones = (this.selectedHabitaciones || []).filter(id => Number(id) !== Number(habId));
    this.reserva.habitacion_ids = [...this.selectedHabitaciones];
    if (this.selectedHabitaciones.length > 0) {
      if (!this.reserva.habitacion_id || !this.selectedHabitaciones.includes(Number(this.reserva.habitacion_id))) {
        this.reserva.habitacion_id = this.selectedHabitaciones[0];
      }
    } else {
      this.reserva.habitacion_id = null as any;
    }
    this.calcularPrecioGrupal();
  }

  clearSelectedHabitaciones(): void {
    if (this.isDisabled) return;
    this.selectedHabitaciones = [];
    this.reserva.habitacion_ids = [];
    this.reserva.habitacion_id = null as any;
    this.calcularPrecioGrupal();
  }

  getSelectedHabitacionesText(): string {
    if (!this.selectedHabitaciones || this.selectedHabitaciones.length === 0) {
      if (this.isCamping()) return 'Ningún camping seleccionado';
      if (this.isFullDay()) return 'Ningún servicio seleccionado';
      return 'Ninguna habitación seleccionada';
    }
    const seleccionadas = this.getSelectedHabitacionesObjects();
    if (this.isFullDay()) {
      const nombres = seleccionadas.map(h => h.descripcion);
      return nombres.length > 0 ? nombres.join(', ') : `${this.selectedHabitaciones.length} seleccionado(s)`;
    }
    if (this.isCamping()) {
      const nombres = seleccionadas.map(h => h.descripcion);
      return nombres.length > 0 ? `${seleccionadas.length}: ${nombres.join(', ')}` : `${this.selectedHabitaciones.length} ${this.selectedHabitaciones.length === 1 ? 'camping seleccionado' : 'campings seleccionados'}`;
    }
    const nros = seleccionadas.map(h => h.nro_habitacion || h.descripcion);
    if (nros.length > 0) {
      return `Hab. ${nros.join(', ')} (${nros.length})`;
    }
    return `${this.selectedHabitaciones.length} ${this.selectedHabitaciones.length === 1 ? 'habitación seleccionada' : 'habitaciones seleccionadas'}`;
  }

  onTipoReservaChange(tipo: 'individual' | 'grupal'): void {
    if (this.isDisabled) return;
    this.tipo_reserva = tipo;
    if (tipo === 'individual') {
      this.reserva.is_grupal = false;
      this.reserva.habitacion_ids = [];
      if (this.selectedHabitaciones.length > 0) {
        this.reserva.habitacion_id = this.selectedHabitaciones[0];
      }
      this.calcularTotal();
    } else {
      this.reserva.is_grupal = true;
      if ((!this.selectedHabitaciones || this.selectedHabitaciones.length === 0) && this.reserva.habitacion_id) {
        this.selectedHabitaciones = [Number(this.reserva.habitacion_id)];
      }
      this.reserva.habitacion_ids = [...this.selectedHabitaciones];
      if (!this.reserva.grupo_nombre) {
        const apellido = this.reserva.primer_apellido || this.reserva.nombre || '';
        this.reserva.grupo_nombre = apellido ? `Grupo ${apellido}` : 'Grupo';
      }
      this.calcularPrecioGrupal();
    }
  }

  changeHabitacionesMulti(event: any): void {
    this.selectedHabitaciones = (event.value || []).map((id: any) => Number(id));
    this.reserva.habitacion_ids = [...this.selectedHabitaciones];
    if (this.selectedHabitaciones.length > 0) {
      if (!this.reserva.habitacion_id || !this.selectedHabitaciones.includes(Number(this.reserva.habitacion_id))) {
        this.reserva.habitacion_id = this.selectedHabitaciones[0];
      }
    }
    this.calcularPrecioGrupal();
  }

  private normalizarPreciosReserva(): void {
    if (!this.reserva) return;
    this.reserva.cantidad_adulto = Number(this.reserva.cantidad_adulto) || 0;
    this.reserva.precio_unit_adulto = Number(this.reserva.precio_unit_adulto) || 0;
    this.reserva.cantidad_ninio = Number(this.reserva.cantidad_ninio) || 0;
    this.reserva.precio_unit_ninio = Number(this.reserva.precio_unit_ninio) || 0;

    const totalDesglosado = (this.reserva.cantidad_adulto * this.reserva.precio_unit_adulto) +
                            (this.reserva.cantidad_ninio * this.reserva.precio_unit_ninio);
    const totalRespaldo = Number(this.reserva.total) || Number((this.reserva as any).precio_unitario) || 0;

    if (totalDesglosado <= 0 && totalRespaldo > 0) {
      if (this.reserva.cantidad_adulto <= 0) {
        const cantHuesped = Number((this.reserva as any).cantidad_huesped) || 0;
        this.reserva.cantidad_adulto = cantHuesped > 0 ? cantHuesped : 1;
      }
      this.reserva.precio_unit_adulto = Math.round((totalRespaldo / this.reserva.cantidad_adulto) * 100) / 100;
    } else if (this.reserva.cantidad_adulto <= 0 && this.reserva.cantidad_ninio <= 0) {
      this.reserva.cantidad_adulto = 1;
    }
  }

  calcularPrecioGrupal(): void {
    if (!this.reserva.cantidad_adulto || this.reserva.cantidad_adulto <= 0) {
      this.reserva.cantidad_adulto = 1;
    }
    if (this.reserva.precio_unit_adulto === undefined || this.reserva.precio_unit_adulto === null) {
      this.reserva.precio_unit_adulto = 0;
    }
    this.calcularTotal();
  }

  focusHabitacion(): void {
    if (this.cboHabitacion?.focus) {
      this.cboHabitacion.focus();
    } else if (this.cboCanalReserva?.focus) {
      this.cboCanalReserva.focus();
    }
  }
  compareHabitacionId(id1: any, id2: any): boolean {
    return id1 != null && id2 != null && Number(id1) === Number(id2);
  }
  //End: Metodos para Reserva Grupal   

  // Este método se llama desde el botón de cerrar
  onClose(): void {
    this.dialogRef.close({
      action: 'close'
    });
  }

  onCancel() {
    if (this.is_externo) {
      this.dialogRef.close();
      return;
    }

    if (this.isEditReserva) {
      this.isEditReserva = false;
      this.btnVisibleCheckIn = true;
      this.btnVisibleCheckOut = true;
      this.isDisabled = true;
      this.mnuVisibleOpciones = true;
      this.btnVisibleCancelReserva = false;
      this.btnVisibleSaveReserva = false;
      this.reserva.anticipo = null as any;
      this.reserva.forma_pago_id = null as any;
      this.reserva.detalle_anticipo = '';
      this.selectedPagoKeys = [];
      this.pagoSeleccionManual = false;
      this.pagoEditInicializado = false;
      this.pagoModificadoEnEdicion = false;
      if (this.reserva.grupo_id || this.reserva.is_grupal) {
        this.selectedHabitaciones = (this.reserva.habitacion_ids && this.reserva.habitacion_ids.length > 0)
          ? this.reserva.habitacion_ids.map(id => Number(id))
          : [Number(this.reserva.habitacion_id)];
      } else {
        this.selectedHabitaciones = [Number(this.reserva.habitacion_id)];
      }
      this.botonGuardarDirectiva.habilitarFormBoton();
      return;
    }

    this.dialogRef.close();
  }

  submitReserva(f: NgForm) {
    if (f.valid) {
      if (!this.reserva.nombre || !this.reserva.nombre.trim()) {
        f.form.controls['nombre']?.setErrors({ required: true });
        f.form.controls['nombre']?.markAsTouched();
        this.alertService.show("El nombre es obligatorio", { duration: 5000, type: 'info' });
        return;
      }
      if (!this.reserva.primer_apellido || !this.reserva.primer_apellido.trim()) {
        f.form.controls['primer_apellido']?.setErrors({ required: true });
        f.form.controls['primer_apellido']?.markAsTouched();
        this.alertService.show("El primer apellido es obligatorio", { duration: 5000, type: 'info' });
        return;
      }
      if (!this.reserva.fecha_ini) {
        f.form.controls['fecha_ini']?.setErrors({ required: true });
        f.form.controls['fecha_ini']?.markAsTouched();
        this.alertService.show("La fecha inicial es obligatoria", { duration: 5000, type: 'info' });
        return;
      }
      if (this.is_externo && (!this.reserva.total || Number(this.reserva.total) <= 0)) {
        f.form.controls['precio_total']?.setErrors({ required: true });
        f.form.controls['precio_total']?.markAsTouched();
        this.alertService.show("El monto no puede ser vacío o cero", { duration: 5000, type: 'info' });
        return;
      }
      if (this.reserva.id > 0 && !this.puedeModificarPago()) {
        const totalGeneral = this.getTotalGeneral();
        const totalPagadoReal = this.getTotalPagadoReal();
        if (totalGeneral + 0.009 < totalPagadoReal) {
          this.alertService.show(
            `El monto total (Bs. ${totalGeneral.toFixed(2)}) no puede ser inferior al monto ya pagado (Bs. ${totalPagadoReal.toFixed(2)})`,
            { duration: 0, type: 'warning' }
          );
          return;
        }
        const detallesBalance: any[] = Array.isArray(this.balance()?.detalles) ? this.balance().detalles : [];
        const baseDet = detallesBalance.find((d: any) => Number(d.is_base) === 1);
        const pagadoBase = baseDet ? this.redondearMoneda(baseDet.pagado) : 0;
        if (pagadoBase > 0 && this.redondearMoneda(this.reserva.total) + 0.009 < pagadoBase) {
          this.alertService.show(
            `El precio de la reserva (Bs. ${Number(this.reserva.total).toFixed(2)}) no puede ser inferior al monto ya pagado (Bs. ${pagadoBase.toFixed(2)})`,
            { duration: 0, type: 'warning' }
          );
          return;
        }
      }
      const anticipoVal = this.redondearMoneda(this.reserva.anticipo);
      const maxPagoPermitido = this.getMaxMontoPago();
      if (anticipoVal > maxPagoPermitido + 0.009) {
        const msgMax = this.puedeModificarPago()
          ? `El monto no puede superar el total de Bs. ${maxPagoPermitido.toFixed(2)}`
          : `El monto no puede superar el saldo pendiente de Bs. ${maxPagoPermitido.toFixed(2)}`;
        this.alertService.show(msgMax, { duration: 5000, type: 'warning' });
        return;
      }
      if (!this.puedeModificarPago() && maxPagoPermitido > 0 && anticipoVal <= 0) {
        f.form.controls['anticipo']?.setErrors({ required: true });
        f.form.controls['anticipo']?.markAsTouched();
        this.alertService.show("El pago no puede ser vacío o cero", { duration: 5000, type: 'warning' });
        return;
      }
      if (anticipoVal > 0 && !this.reserva.forma_pago_id) {
        f.form.controls['forma_pago_id']?.setErrors({ required: true });
        f.form.controls['forma_pago_id']?.markAsTouched();
        this.alertService.show("Debe seleccionar la forma de pago", { duration: 5000, type: 'warning' });
        return;
      }
      const tieneComprobante = !!this.comprobanteFile || (!this.eliminarComprobanteFlag && (!!this.comprobantePreviewUrl || !!this.reserva.comprobante_pago));
      if (!tieneComprobante) {
        this.alertService.show("Debe cargar comprobante de pago", { duration: 5000, type: 'warning' });
        return;
      }
      if (this.tipo_reserva === 'grupal') {
        if (!this.selectedHabitaciones || this.selectedHabitaciones.length === 0) {
          let msg = "Debe seleccionar al menos una habitación para la reserva grupal";
          if (this.isCamping()) {
            msg = "Debe seleccionar al menos un camping para la reserva grupal";
          } else if (this.isFullDay()) {
            msg = "Debe seleccionar al menos un servicio o área para la reserva grupal";
          }
          this.alertService.show(msg, { duration: 5000, type: 'info' });
          return;
        }
        this.reserva.is_grupal = true;
        this.reserva.habitacion_ids = this.selectedHabitaciones.map(id => Number(id));
        if (!this.reserva.habitacion_id || !this.reserva.habitacion_ids.includes(Number(this.reserva.habitacion_id))) {
          this.reserva.habitacion_id = this.reserva.habitacion_ids[0];
        }
      } else {
        this.reserva.is_grupal = false;
        this.reserva.habitacion_ids = [this.reserva.habitacion_id];
      }
      if (this.nuevoServicio.producto_id && Number(this.nuevoServicio.cantidad) > 0) {
        this.calcularTotalNuevoServicio();
        if (!this.reserva.transacciones) {
          this.reserva.transacciones = [];
        }
        this.reserva.transacciones.push({ ...this.nuevoServicio });
        this.inicializarNuevoServicio();
      }
      if (this.isFullDay()) {
        this.reserva.fecha_fin = this.reserva.fecha_ini;
      }
      if (!this.validarDisponibilidadHabitacionesSeleccionadas()) {
        return;
      }
      if (!this.validarCapacidadBusSeleccionado()) {
        return;
      }
      this.botonGuardarDirectiva.deshabilitarFormBoton();
      if (this.reserva.id > 0) {
        this.modificarReserva();
      } else {
        this.crearReserva();
      }
    } else {
      f.form.markAllAsTouched();
      Object.values(f.form.controls).forEach(control => {
        control.markAsTouched();
        control.updateValueAndValidity({ onlySelf: true });
      });
      this.alertService.show("Debe llenar todos los campos requeridos", { duration: 5000, type: 'info' });
    }
  }

  crearReserva() {
    if (this.isFullDay()) {
      this.reserva.fecha_fin = this.reserva.fecha_ini;
    }
    const cantAdulto = Number(this.reserva.cantidad_adulto) || 0;
    const precioAdulto = Number(this.reserva.precio_unit_adulto) || 0;
    const cantNinio = Number(this.reserva.cantidad_ninio) || 0;
    const precioNinio = Number(this.reserva.precio_unit_ninio) || 0;
    const totalBase = (cantAdulto * precioAdulto) + (cantNinio * precioNinio);

    const montoPago = this.redondearMoneda(this.reserva.anticipo);
    const pagosDetalle = montoPago > 0 ? this.generarPagosDetallePayload() : [];

    const payload: any = {
      ...this.reserva,
      fecha_ini: moment(this.reserva.fecha_ini).format('YYYY-MM-DD'),
      fecha_fin: moment(this.reserva.fecha_fin).format('YYYY-MM-DD'),
      email: this.reserva.correo || (this.reserva as any).email || '',
      cantidad: 1,
      precio_unitario: totalBase,
      cantidad_adulto: cantAdulto,
      precio_unit_adulto: precioAdulto,
      cantidad_ninio: cantNinio,
      precio_unit_ninio: precioNinio,
      cantidad_huesped: (cantAdulto + cantNinio) > 0 ? (cantAdulto + cantNinio) : 1,
      bus_id: this.reserva.bus_id ? Number(this.reserva.bus_id) : null,
      transacciones: this.reserva.transacciones || [],
      anticipo: montoPago,
      detalle_anticipo: montoPago > 0 ? (this.reserva.detalle_anticipo || '') : '',
      pagos_detalle: pagosDetalle,
      notas_pendientes: this.notasPendientes
    };

    let requestPayload: ReservaModel | FormData = payload;
    if (this.comprobanteFile) {
      const formData = new FormData();
      formData.append('data_json', JSON.stringify(payload));
      formData.append('comprobante_pago_imagen', this.comprobanteFile, this.comprobanteFile.name);
      requestPayload = formData;
    }

    this.reservaService.crear(requestPayload).subscribe({
      next: (res) => {
        if (res.correcto) {
          let data: any = {};
          try {
            data = typeof res.dato === 'string' ? JSON.parse(res.dato) : (res.dato || {});
          } catch (e) {
            data = res.dato || {};
          }
          if (data.reserva) {
            this.reserva = data.reserva as ReservaModel;
          } else if (data.reservas && data.reservas.length > 0) {
            this.reserva = data.reservas[0] as ReservaModel;
          }
          if (this.reserva.comprobante_pago_base64) {
            this.comprobantePreviewUrl = this.reserva.comprobante_pago_base64;
          } else if (!this.reserva.comprobante_pago) {
            this.comprobantePreviewUrl = null;
          }
          this.comprobanteNombre = this.reserva.comprobante_pago || '';
          this.comprobanteFile = null;
          this.eliminarComprobanteFlag = false;
          this.cargarDisponibilidadBuses();
          this.normalizarPreciosReserva();
          this.calcularTotal();
          if (this.is_externo) {
            this.reserva.is_externo = 1;
          }
          this.balance.set(data.balance); //Establecer valor a por medio de signal                
          this.reserva.anticipo = null as any;
          this.reserva.forma_pago_id = null as any;
          this.reserva.detalle_anticipo = '';
          this.selectedPagoKeys = [];
          this.pagoSeleccionManual = false;
          this.pagoEditInicializado = false;
          this.pagoModificadoEnEdicion = false;
          if (this.reserva.id > 0) {
            this.cargarDatosPagos(this.reserva.id, true);
          }
          this.reserva.fecha_ini = moment(this.reserva.fecha_ini).format("YYYY-MM-DD");
          this.reserva.fecha_fin = moment(this.reserva.fecha_fin).format("YYYY-MM-DD");
          this.cargarDisponibilidadBuses();

          if (this.reserva.grupo_id || this.reserva.is_grupal) {
            this.tipo_reserva = 'grupal';
            if (this.reserva.habitacion_ids && this.reserva.habitacion_ids.length > 0) {
              this.selectedHabitaciones = this.reserva.habitacion_ids.map(id => Number(id));
            }
          } else {
            this.tipo_reserva = 'individual';
            this.selectedHabitaciones = [Number(this.reserva.habitacion_id)];
          }

          // Limpiar borde naranja de cualquier reserva registrada anteriormente
          if (this.items) {
            const allItems = this.items.get();
            const updates: any[] = [];
            allItems.forEach((it: any) => {
              if (it.className && it.className.includes('new-reservation-highlight')) {
                updates.push({
                  id: it.id,
                  className: it.className.replace(/\bnew-reservation-highlight\b/g, '').trim()
                });
              }
            });
            if (updates.length > 0) {
              this.items.update(updates);
            }
          }

          // Si es grupal y se crearon múltiples reservas, actualizarlas todas en el timeline
          if (data.reservas && Array.isArray(data.reservas) && data.reservas.length > 0) {
            const esGrup = this.tipo_reserva === 'grupal' || data.reservas.length > 1 || !!this.reserva.grupo_id;
            const habShortList = esGrup
              ? data.reservas
                  .map((rv: any) => {
                    const hObj = this.habitaciones?.find(hb => Number(hb.id) === Number(rv.habitacion_id));
                    return hObj ? (hObj.nro_habitacion || hObj.descripcion) : (rv.nro_habitacion || '');
                  })
                  .filter(Boolean)
              : [];
            const grupoHabsShort = habShortList.slice(0, 4).join(', ') + (habShortList.length > 4 ? ` +${habShortList.length - 4}` : '');

            data.reservas.forEach((r: any) => {
              const esMismoDia = moment(r.fecha_ini).isSame(moment(r.fecha_fin), 'day');
              const esFD = this.isFullDay() || esMismoDia;
              const r_ini = esFD ? moment(r.fecha_ini).format("YYYY-MM-DD 03:00") : moment(r.fecha_ini).format("YYYY-MM-DD 13:00");
              const r_fin = esFD ? moment(r.fecha_ini).format("YYYY-MM-DD 21:00") : moment(r.fecha_fin).format("YYYY-MM-DD 11:00");
              const newCls = (r.color ? r.color + ' new-reservation-highlight' : 'new-reservation-highlight') + (esGrup ? ' is-group-reservation' : '');
              this.items.update({
                id: r.id,
                correlativo: r.correlativo,
                cliente: r.cliente,
                start: r_ini,
                end: r_fin,
                group: r.habitacion_id,
                className: newCls,
                saldo: r.saldo,
                grupo_id: r.grupo_id,
                grupo_nombre: r.grupo_nombre,
                es_grupal: esGrup,
                grupo_count: data.reservas.length,
                grupo_habs_short: grupoHabsShort
              });
            });
            const msgSuccess = (this.tipo_reserva === 'grupal' && data.reservas && data.reservas.length > 1)
              ? (this.isCamping()
                ? `Reserva grupal creada con éxito (${data.reservas.length} campings)`
                : (this.isFullDay()
                  ? `Reserva grupal creada con éxito`
                  : `Reserva grupal creada con éxito (${data.reservas.length} habitaciones)`))
              : `Se guardó la reserva`;
            this.alertService.show(msgSuccess, { duration: 5000, type: 'success' });
          } else {
            const newClassName = this.reserva.color ? this.reserva.color + ' new-reservation-highlight' : 'new-reservation-highlight';
            const esMismoDia = moment(this.reserva.fecha_ini).isSame(moment(this.reserva.fecha_fin), 'day');
            const esFD = this.isFullDay() || esMismoDia;
            const timelineStart = esFD ? moment(this.reserva.fecha_ini).format("YYYY-MM-DD 03:00") : moment(this.reserva.fecha_ini).format("YYYY-MM-DD 13:00");
            const timelineEnd = esFD ? moment(this.reserva.fecha_ini).format("YYYY-MM-DD 21:00") : moment(this.reserva.fecha_fin).format("YYYY-MM-DD 11:00");
            this.items.update({ id: this.reserva.id, correlativo: this.reserva.correlativo, cliente: this.reserva.cliente, start: timelineStart, end: timelineEnd, group: this.reserva.habitacion_id, className: newClassName, saldo: this.reserva.saldo });
            this.alertService.show("Se guardó la reserva", { duration: 5000, type: 'success' });
          }

          if (this.is_externo) {
            const finalId = Number(this.reserva?.id || data?.id || (data.reservas && data.reservas[0]?.id)) || 0;
            this.dialogRef.close({ action: 'saved', reserva: this.reserva, reserva_id: finalId, id: finalId });
            return;
          }

          this.isDisabled = true;
          this.btnVisibleCheckIn = true;
          this.btnVisibleCheckOut = true;
          this.mnuVisibleOpciones = true;
          this.btnVisibleCancelReserva = false;
          this.btnVisibleSaveReserva = false;
          this.isVisibleTabs = true;

          //Cargar transacciones del servicio extra al crear reserva 
          this.reserva.transacciones = data.transacciones;
          this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);

          this.comunicacionService.executeActionReserva.set(true); //Señal para indicar que hubo accion en reserva               
          this.comunicacionService.loadBitacoraSignal.set({ reserva_id: this.reserva.id, trigger: Date.now() });
          this.triggerEstadoReserva.set(Date.now());

        } else {
          this.alertService.show(res.mensaje, { duration: 5000, type: 'info' });
        }

        this.botonGuardarDirectiva.habilitarFormBoton();

      },
      error: (error) => {
        this.botonGuardarDirectiva.habilitarFormBoton();
      }
    })
  }

  editarReserva() {
    this.isEditReserva = true;
    this.isDisabled = false;
    this.mnuVisibleOpciones = false;
    this.btnVisibleCancelReserva = true;
    this.btnVisibleSaveReserva = true;
    this.btnVisibleCheckIn = false;
    this.btnVisibleCheckOut = false;
    this.normalizarPreciosReserva();
    this.calcularTotal();
    if (this.puedeModificarPago()) {
      this.inicializarDatosPagoParaEdicion();
      this.pagoEditInicializado = true;
    } else {
      this.reserva.anticipo = null as any;
      this.reserva.forma_pago_id = null as any;
      this.reserva.detalle_anticipo = '';
      this.selectedPagoKeys = [];
      this.pagoSeleccionManual = false;
      this.pagoEditInicializado = false;
    }
  }

  modificarReserva() {
    if (this.isFullDay()) {
      this.reserva.fecha_fin = this.reserva.fecha_ini;
    }
    const cantAdulto = Number(this.reserva.cantidad_adulto) || 0;
    const precioAdulto = Number(this.reserva.precio_unit_adulto) || 0;
    const cantNinio = Number(this.reserva.cantidad_ninio) || 0;
    const precioNinio = Number(this.reserva.precio_unit_ninio) || 0;
    const totalBase = (cantAdulto * precioAdulto) + (cantNinio * precioNinio);
    const anticipoIngresado = this.redondearMoneda(this.reserva.anticipo);
    const formaPagoEditada = this.reserva.forma_pago_id || null;
    const detalleEditado = this.reserva.detalle_anticipo || '';
    const pagosDetalle = anticipoIngresado > 0 ? this.generarPagosDetallePayload() : [];

    const modificarPago = this.puedeModificarPago() && this.pagoModificadoEnEdicion;
    const payload: any = {
      ...this.reserva,
      fecha_ini: moment(this.reserva.fecha_ini).format('YYYY-MM-DD'),
      fecha_fin: moment(this.reserva.fecha_fin).format('YYYY-MM-DD'),
      email: this.reserva.correo || (this.reserva as any).email || '',
      cantidad: 1,
      precio_unitario: totalBase,
      cantidad_adulto: cantAdulto,
      precio_unit_adulto: precioAdulto,
      cantidad_ninio: cantNinio,
      precio_unit_ninio: precioNinio,
      cantidad_huesped: (cantAdulto + cantNinio) > 0 ? (cantAdulto + cantNinio) : 1,
      bus_id: this.reserva.bus_id ? Number(this.reserva.bus_id) : null,
      transacciones: this.reserva.transacciones || [],
      pago_id: this.pagoRegistradoInfo?.id || null,
      forma_pago_id: formaPagoEditada,
      anticipo: anticipoIngresado,
      anticipo_editado: modificarPago || !this.puedeModificarPago(),
      modo_nuevo_pago: !this.puedeModificarPago(),
      modo_modificar_pago: modificarPago,
      pagos_detalle: pagosDetalle,
      detalle_anticipo: detalleEditado,
      eliminar_comprobante: this.eliminarComprobanteFlag
    };

    let requestPayload: ReservaModel | FormData = payload;
    if (this.comprobanteFile) {
      const formData = new FormData();
      formData.append('_method', 'PUT');
      formData.append('data_json', JSON.stringify(payload));
      formData.append('comprobante_pago_imagen', this.comprobanteFile, this.comprobanteFile.name);
      requestPayload = formData;
    }

    this.reservaService.modificar(requestPayload, this.reserva.id).subscribe({
      next: (res) => {
        if (res.correcto) {
          let data: any = {};
          try {
            data = typeof res.dato === 'string' ? JSON.parse(res.dato) : (res.dato || {});
          } catch (e) {
            data = res.dato || {};
          }
          if (data.reserva) {
            this.reserva = data.reserva as ReservaModel;
          } else if (data.reservas && data.reservas.length > 0) {
            this.reserva = data.reservas[0] as ReservaModel;
          }
          if (this.reserva.comprobante_pago_base64) {
            this.comprobantePreviewUrl = this.reserva.comprobante_pago_base64;
          } else if (!this.reserva.comprobante_pago) {
            this.comprobantePreviewUrl = null;
          }
          this.comprobanteNombre = this.reserva.comprobante_pago || '';
          this.comprobanteFile = null;
          this.eliminarComprobanteFlag = false;
          this.cargarDisponibilidadBuses();
          this.normalizarPreciosReserva();
          this.calcularTotal();
          if (this.is_externo) {
            this.reserva.is_externo = 1;
          }
          this.balance.set(data.balance); //Establecer valor a por medio de signal                
          this.reserva.anticipo = null as any;
          this.reserva.forma_pago_id = null as any;
          this.reserva.detalle_anticipo = '';
          this.selectedPagoKeys = [];
          this.pagoSeleccionManual = false;
          this.pagoEditInicializado = false;
          this.pagoModificadoEnEdicion = false;
          if (this.reserva.id > 0) {
            this.cargarDatosPagos(this.reserva.id, true);
          }
          this.reserva.fecha_ini = moment(this.reserva.fecha_ini).format("YYYY-MM-DD");
          this.reserva.fecha_fin = moment(this.reserva.fecha_fin).format("YYYY-MM-DD");
          this.cargarDisponibilidadBuses();

          if (this.reserva.grupo_id || this.reserva.is_grupal) {
            this.tipo_reserva = 'grupal';
            if (this.reserva.habitacion_ids && this.reserva.habitacion_ids.length > 0) {
              this.selectedHabitaciones = this.reserva.habitacion_ids.map(id => Number(id));
            }
          } else {
            this.tipo_reserva = 'individual';
            this.selectedHabitaciones = [Number(this.reserva.habitacion_id)];
          }
          // Si es grupal y se crearon/actualizaron múltiples reservas, actualizarlas todas en el timeline
          if (data.reservas && Array.isArray(data.reservas) && data.reservas.length > 0) {
            const esGrup = this.tipo_reserva === 'grupal' || data.reservas.length > 1 || !!this.reserva.grupo_id;
            const habShortList = esGrup
              ? data.reservas
                  .map((rv: any) => {
                    const hObj = this.habitaciones?.find(hb => Number(hb.id) === Number(rv.habitacion_id));
                    return hObj ? (hObj.nro_habitacion || hObj.descripcion) : (rv.nro_habitacion || '');
                  })
                  .filter(Boolean)
              : [];
            const grupoHabsShort = habShortList.slice(0, 4).join(', ') + (habShortList.length > 4 ? ` +${habShortList.length - 4}` : '');

            data.reservas.forEach((r: any) => {
              const esMismoDia = moment(r.fecha_ini).isSame(moment(r.fecha_fin), 'day');
              const esFD = this.isFullDay() || esMismoDia;
              const r_ini = esFD ? moment(r.fecha_ini).format("YYYY-MM-DD 03:00") : moment(r.fecha_ini).format("YYYY-MM-DD 13:00");
              const r_fin = esFD ? moment(r.fecha_ini).format("YYYY-MM-DD 21:00") : moment(r.fecha_fin).format("YYYY-MM-DD 11:00");
              const newCls = (r.color ? r.color + ' new-reservation-highlight' : 'new-reservation-highlight') + (esGrup ? ' is-group-reservation' : '');
              this.items.update({
                id: r.id,
                correlativo: r.correlativo,
                cliente: r.cliente,
                start: r_ini,
                end: r_fin,
                group: r.habitacion_id,
                className: newCls,
                saldo: r.saldo,
                grupo_id: r.grupo_id,
                grupo_nombre: r.grupo_nombre,
                es_grupal: esGrup,
                grupo_count: data.reservas.length,
                grupo_habs_short: grupoHabsShort
              });
            });
            const msgSuccess = (this.tipo_reserva === 'grupal' && data.reservas && data.reservas.length > 1)
              ? (this.isCamping()
                ? `Reserva grupal actualizada con éxito (${data.reservas.length} campings)`
                : (this.isFullDay()
                  ? `Reserva grupal actualizada con éxito`
                  : `Reserva grupal actualizada con éxito (${data.reservas.length} habitaciones)`))
              : `Se guardó la reserva`;
            this.alertService.show(msgSuccess, { duration: 5000, type: 'success' });
          } else {
            const esMismoDia = moment(this.reserva.fecha_ini).isSame(moment(this.reserva.fecha_fin), 'day');
            const esFD = this.isFullDay() || esMismoDia;
            const timelineStart = esFD ? moment(this.reserva.fecha_ini).format("YYYY-MM-DD 03:00") : moment(this.reserva.fecha_ini).format("YYYY-MM-DD 13:00");
            const timelineEnd = esFD ? moment(this.reserva.fecha_ini).format("YYYY-MM-DD 21:00") : moment(this.reserva.fecha_fin).format("YYYY-MM-DD 11:00");
            this.items.update({ id: this.reserva.id, correlativo: this.reserva.correlativo, cliente: this.reserva.cliente, start: timelineStart, end: timelineEnd, group: this.reserva.habitacion_id, className: this.reserva.color, saldo: this.reserva.saldo });
            this.alertService.show("Se guardó la reserva", { duration: 5000, type: 'success' });
          }

          if (this.is_externo) {
            const finalId = Number(this.reserva?.id || data?.id || (data.reservas && data.reservas[0]?.id)) || 0;
            this.dialogRef.close({ action: 'saved', reserva: this.reserva, reserva_id: finalId, id: finalId });
            return;
          }

          this.isEditReserva = false;
          this.isDisabled = true;
          this.btnVisibleCheckIn = true;
          this.btnVisibleCheckOut = true;
          this.mnuVisibleOpciones = true;
          this.btnVisibleCancelReserva = false;
          this.btnVisibleSaveReserva = false;

          // Si es grupal, mantener / sincronizar selectedHabitaciones y tipo_reserva
          if (this.reserva.grupo_id || this.reserva.is_grupal) {
            this.tipo_reserva = 'grupal';
            if (this.reserva.habitacion_ids && this.reserva.habitacion_ids.length > 0) {
              this.selectedHabitaciones = this.reserva.habitacion_ids.map(id => Number(id));
            }
          } else {
            this.tipo_reserva = 'individual';
            this.selectedHabitaciones = [Number(this.reserva.habitacion_id)];
          }

          //Cargar transacciones del servicio extra al crear reserva 
          this.reserva.transacciones = data.transacciones;
          this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);

          this.comunicacionService.executeActionReserva.set(true);//Señal para indicar que hubo accion en reserva              
          this.comunicacionService.loadBitacoraSignal.set({ reserva_id: this.reserva.id, trigger: Date.now() });
          this.triggerEstadoReserva.set(Date.now());

        } else {
          this.alertService.show(res.mensaje, { duration: 5000, type: 'info' });
        }

        this.botonGuardarDirectiva.habilitarFormBoton();

      },
      error: (error) => {
        this.botonGuardarDirectiva.habilitarFormBoton();
      }
    })
  }

  eliminarReserva(enterAnimationDuration: string, exitAnimationDuration: string) {
    const dialogRef = this.dialog.open(ConfirmarEliminarComponent, {
      width: '250px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: this.reserva.id
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {//eliminar
        this.botonGuardarDirectiva.deshabilitarFormBoton();
        forkJoin({
          reserva: this.reservaService.eliminar(this.reserva.id),
        }).subscribe({
          next: (res) => {
            if (res.reserva.correcto) {
              this.reserva = JSON.parse(res.reserva.dato) as ReservaModel;
              this.items.remove(this.reserva.id);
              this.comunicacionService.executeActionReserva.set(true);//Señal para indicar que hubo accion en reserva                     
              this.dialogRef.close();

            } else {
              this.alertService.show(res.reserva.mensaje, { duration: 5000, type: 'info' });
              this.botonGuardarDirectiva.habilitarFormBoton();
            }
          },
        });
      }
    });
  }

  mostrarVisorPdf(pdf_base64: string) {
    if (this.reserva) {
      const nro = this.reserva.correlativo || this.reserva.id || '';
      const titulo = nro ? `Comprobante de Reserva #${nro}` : 'Comprobante de Reserva';
      if (!pdf_base64) {
        this.documentoService.obtenerVoucherReserva(this.reserva.id).subscribe({
          next: (res) => {
            this.cargarVisorPdf(res, titulo);
          }
        });
      } else {
        this.cargarVisorPdf(pdf_base64, titulo);
      }
    }
  }

  mostrarRegistroHuespedPdf() {
    if (this.reserva && this.reserva.id > 0) {
      const nro = this.reserva.correlativo || this.reserva.id || '';
      const titulo = nro ? `Registro de Huésped #${nro}` : 'Registro de Huésped';
      this.documentoService.obtenerRegistroHuesped(this.reserva.id).subscribe({
        next: (res) => {
          this.cargarVisorPdf(res, titulo);
        }
      });
    }
  }

  private cargarVisorPdf(pdf_base64: string, titulo_documento: string): void {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 850;
    this.dialogVoucherRef = this.dialog.open(PdfViewerComponent, {
      width: isMobile ? '96vw' : '50vw',
      maxWidth: '96vw',
      height: isMobile ? '85dvh' : '80dvh',
      maxHeight: '92dvh',
      data: { pdf_base64, titulo_documento },
      disableClose: true,
    });
  }

  mostrarConfirmarEstado(title_estado: string, enterAnimationDuration: string, exitAnimationDuration: string, estado_reserva_id: number, btnDirective?: BotonGuardarDirective) {
    const dialogRef = this.dialog.open(ConfirmarComponent, {
      width: '250px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: { title: title_estado }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const data_reserva = { ...this.reserva }; //Clonar reserva
        data_reserva.estado_reserva_id = estado_reserva_id;
        const directivaActiva = btnDirective || this.botonGuardarDirectiva;
        directivaActiva?.deshabilitarFormBoton();

        forkJoin({
          reserva: this.reservaService.estado(data_reserva),
        }).subscribe({
          next: (res) => {
            if (res.reserva?.correcto) {
              this.reserva = JSON.parse(res.reserva.dato) as ReservaModel;

              let fecha_hora_ini = moment(this.reserva.fecha_ini).format("YYYY-MM-DD HH:mm");
              let fecha_hora_fin = moment(this.reserva.fecha_fin).format("YYYY-MM-DD HH:mm");
              this.reserva.fecha_ini = moment(this.reserva.fecha_ini).format("YYYY-MM-DD");
              this.reserva.fecha_fin = moment(this.reserva.fecha_fin).format("YYYY-MM-DD");

              this.items.update({ id: this.reserva.id, cliente: this.reserva.cliente, start: fecha_hora_ini, end: fecha_hora_fin, group: this.reserva.habitacion_id, className: this.reserva.color, saldo: this.reserva.saldo });
              this.isDisabled = true;
              this.mnuVisibleOpciones = true;
              this.btnVisibleCancelReserva = false;
              this.btnVisibleSaveReserva = false;
              this.comunicacionService.executeActionReserva.set(true);
              this.comunicacionService.loadBitacoraSignal.set({ reserva_id: this.reserva.id, trigger: Date.now() });

              if (estado_reserva_id == 3 && !this.isFullDayOrCamping()) { // Estado Check Out (solo para habitaciones)
                this.updateGroupsSignal.set(this.reserva.habitacion_id);
              }

              this.triggerEstadoReserva.set(Date.now());

            } else {
              this.alertService.show(res.reserva.mensaje, { duration: 10000, type: 'info' });
            }

            directivaActiva?.habilitarFormBoton();
          },
          error: () => {
            directivaActiva?.habilitarFormBoton();

          },
        });
      }
    });
  }

  onDniEnter(event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    this.verificarNroDocumento(this.reserva.nro_documento);
    if (this.cboTipoDocId) {
      this.cboTipoDocId.focus();
    }
  }

  verificarNroDocumento(nro_documento: string) {
    if (this.isDisabled) return;
    const doc = nro_documento ? (nro_documento + '').trim() : '';
    if (!doc) return;

    this.isSearchingDni = true;
    this.personaService.personaPorNroDocumento(doc).subscribe({
      next: (res: any) => {
        this.isSearchingDni = false;
        if (res && typeof res === 'object' && Object.keys(res).length > 0) {
          const {
            tipo_doc_id,
            nacionalidad_id,
            nombre,
            primer_apellido,
            segundo_apellido,
            telefono,
            email,
            id
          } = res;

          this.reserva.tipo_doc_id = tipo_doc_id ? Number(tipo_doc_id) : (this.reserva.tipo_doc_id || 1);
          this.reserva.nacionalidad_id = nacionalidad_id ? Number(nacionalidad_id) : (this.reserva.nacionalidad_id || 1);
          this.reserva.nombre = nombre || '';
          this.reserva.primer_apellido = primer_apellido || '';
          this.reserva.segundo_apellido = segundo_apellido || '';
          this.reserva.telefono = telefono || '';
          this.reserva.correo = email || res.correo || '';
          if (id) {
            this.reserva.cliente_id = Number(id);
          }
        } else {
          // Cliente nuevo: asegurar valores válidos para selectores requeridos
          if (!this.reserva.tipo_doc_id) {
            this.reserva.tipo_doc_id = 1;
          }
          if (!this.reserva.nacionalidad_id) {
            this.reserva.nacionalidad_id = 1;
          }
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isSearchingDni = false;
        console.error('Error al verificar documento:', error);
        if (!this.reserva.tipo_doc_id) this.reserva.tipo_doc_id = 1;
        if (!this.reserva.nacionalidad_id) this.reserva.nacionalidad_id = 1;
        this.cdr.detectChanges();
      }
    });
  }

  getNoches(): number {
    if (this.isFullDay()) return 1;
    if (!this.reserva.fecha_ini || !this.reserva.fecha_fin) return 1;
    const fecha_inicio = moment(this.reserva.fecha_ini);
    const fecha_fin = moment(this.reserva.fecha_fin);
    let diff = Math.round(fecha_fin.diff(fecha_inicio, 'days', true));
    return diff <= 0 ? 1 : diff;
  }

  private redondearMoneda(valor: any): number {
    if (valor === null || valor === undefined || valor === '') return 0;
    const limpio = typeof valor === 'string' ? valor.replace(',', '.') : valor;
    const num = Number(limpio);
    if (isNaN(num)) return 0;
    const redondeado = Math.round((num + Number.EPSILON) * 100) / 100;
    return redondeado === 0 ? 0 : redondeado;
  }

  private getDetalleBaseResumen(): string {
    if (this.tipo_reserva === 'grupal' && this.selectedHabitaciones && this.selectedHabitaciones.length > 0) {
      const seleccionadas = this.getSelectedHabitacionesObjects();
      if (seleccionadas.length > 0) {
        if (this.isFullDay() || this.isCamping()) {
          return seleccionadas.map(h => (h.descripcion || '').trim().toUpperCase()).filter(Boolean).join(', ') || (this.isFullDay() ? 'FULL DAY' : 'CAMPING');
        }
        const nros = seleccionadas.map(h => String(h.nro_habitacion || h.descripcion || '').trim()).filter(Boolean);
        if (nros.length > 0) {
          return `HABITACION ${nros.join(', ')}`;
        }
      }
    }
    const hab = this.getHabitacionActual();
    if (hab) {
      if (this.isFullDay(hab)) {
        return (hab.descripcion || 'FULL DAY').trim().toUpperCase();
      }
      if (this.isCamping(hab)) {
        return (hab.descripcion || 'CAMPING').trim().toUpperCase();
      }
      const nro = String(hab.nro_habitacion || hab.descripcion || '').trim();
      return nro ? `HABITACION ${nro}` : 'HABITACION';
    }
    const fallbackNro = String((this.reserva as any)?.nro_habitacion || '').trim();
    if (fallbackNro) {
      return `HABITACION ${fallbackNro}`;
    }
    return 'HABITACION';
  }

  private buildRawResumenItems(): Array<{
    key: string;
    is_base: number;
    index: number;
    transaccion_id: number | null;
    detalle: string;
    cantidad: number;
    monto: number;
    pagadoPrevio: number;
    saldoPrevio: number;
  }> {
    const esExistente = !!(this.reserva && this.reserva.id && this.reserva.id > 0);
    const detallesBalance: any[] = (esExistente && Array.isArray(this.balance()?.detalles)) ? this.balance().detalles : [];
    const baseDet = detallesBalance.find((d: any) => Number(d.is_base) === 1);

    const montoBase = this.redondearMoneda(this.reserva?.total);
    let pagadoBasePrevio = esExistente && baseDet
      ? Math.min(montoBase, this.redondearMoneda(baseDet.pagado))
      : 0;

    const items: Array<{
      key: string;
      is_base: number;
      index: number;
      transaccion_id: number | null;
      detalle: string;
      cantidad: number;
      monto: number;
      pagadoPrevio: number;
      saldoPrevio: number;
    }> = [
      {
        key: 'base',
        is_base: 1,
        index: -1,
        transaccion_id: baseDet ? Number(baseDet.id || baseDet.transaccion_id) : null,
        detalle: this.getDetalleBaseResumen(),
        cantidad: this.getNoches(),
        monto: montoBase,
        pagadoPrevio: pagadoBasePrevio,
        saldoPrevio: this.redondearMoneda(Math.max(0, montoBase - pagadoBasePrevio))
      }
    ];

    const listaServicios = Array.isArray(this.reserva?.transacciones) ? this.reserva.transacciones : [];
    const serviciosConIndice = listaServicios.map((t, idx) => ({ t, idx }));
    serviciosConIndice.sort((a, b) => {
      const idA = Number(a.t?.id) || 0;
      const idB = Number(b.t?.id) || 0;
      if (idA > 0 && idB > 0) return idA - idB;
      if (idA > 0) return -1;
      if (idB > 0) return 1;
      return a.idx - b.idx;
    });

    for (const { t, idx } of serviciosConIndice) {
      const trId = Number(t?.id) || 0;
      const key = trId > 0 ? `tr_${trId}` : `srv_${idx}`;
      const montoSrv = this.redondearMoneda(
        t.total !== undefined && t.total !== null
          ? t.total
          : ((Number(t.cantidad) || 0) * (Number(t.precio_unitario) || 0))
      );
      const srvDet = (esExistente && trId > 0)
        ? detallesBalance.find((d: any) => Number(d.id || d.transaccion_id) === trId)
        : null;
      const pagadoSrvPrevio = srvDet
        ? Math.min(montoSrv, this.redondearMoneda(srvDet.pagado))
        : 0;

      items.push({
        key,
        is_base: 0,
        index: idx,
        transaccion_id: trId > 0 ? trId : null,
        detalle: (t.descripcion || 'SERVICIO').trim(),
        cantidad: Number(t.cantidad) || 0,
        monto: montoSrv,
        pagadoPrevio: pagadoSrvPrevio,
        saldoPrevio: this.redondearMoneda(Math.max(0, montoSrv - pagadoSrvPrevio))
      });
    }

    // Respaldo si es reserva existente con pagos pero aún no llegó detallesBalance
    if (esExistente && detallesBalance.length === 0) {
      let restantePrevio = this.getYaPagado();
      for (const it of items) {
        if (restantePrevio <= 0) break;
        const aplicar = this.redondearMoneda(Math.min(restantePrevio, it.monto));
        it.pagadoPrevio = aplicar;
        it.saldoPrevio = this.redondearMoneda(Math.max(0, it.monto - aplicar));
        restantePrevio = this.redondearMoneda(restantePrevio - aplicar);
      }
    }

    return items;
  }

  puedeModificarPago(): boolean {
    return !this.isDisabled
      && !!(this.reserva && this.reserva.id && this.reserva.id > 0)
      && Number(this.reserva.estado_reserva_id) !== 3;
  }

  private getCapacidadPagoItem(item: { monto: number; saldoPrevio: number }): number {
    return this.puedeModificarPago() ? item.monto : item.saldoPrevio;
  }

  private getMontoInicialSeleccionItem(item: { monto: number; pagadoPrevio: number; saldoPrevio: number }): number {
    if (this.puedeModificarPago()) {
      return item.pagadoPrevio > 0 ? item.pagadoPrevio : item.saldoPrevio;
    }
    return item.saldoPrevio;
  }

  private inicializarDatosPagoParaEdicion(): void {
    // Al entrar en modo Modificar, los checkboxes inician desmarcados
    // para que el usuario marque nuevamente lo que desea modificar,
    // pero se recupera la forma de pago con la que se registró el pago.
    this.selectedPagoKeys = [];
    this.pagoSeleccionManual = false;
    this.pagoModificadoEnEdicion = false;
    this.reserva.anticipo = null as any;
    this.reserva.forma_pago_id = this.pagoRegistradoInfo?.forma_pago_id
      ? Number(this.pagoRegistradoInfo.forma_pago_id)
      : null as any;
    this.reserva.detalle_anticipo = '';
  }

  private activarEdicionPago(): void {
    if (this.puedeModificarPago() && !this.pagoModificadoEnEdicion) {
      this.pagoModificadoEnEdicion = true;
      if (!this.reserva.forma_pago_id && this.pagoRegistradoInfo?.forma_pago_id) {
        this.reserva.forma_pago_id = this.pagoRegistradoInfo.forma_pago_id;
      }
    }
  }

  getMaxMontoPago(): number {
    if (this.puedeModificarPago()) {
      return this.getTotalGeneral();
    }
    return this.getSaldoPendientePrevioTotal();
  }

  isDatosPagoDisabled(): boolean {
    return this.isDisabled || this.getMaxMontoPago() <= 0;
  }

  isPagoItemDisabled(item: any): boolean {
    if (this.isDisabled || !item || item.monto <= 0) {
      return true;
    }
    if (this.puedeModificarPago()) {
      return false;
    }
    return item.saldoPrevio <= 0;
  }

  getResumenPagoItems(): Array<{
    key: string;
    is_base: number;
    index: number;
    transaccion_id: number | null;
    detalle: string;
    cantidad: number;
    monto: number;
    pagadoPrevio: number;
    saldoPrevio: number;
    cubiertoActual: number;
    pagadoMostrar: number;
    saldoMostrar: number;
  }> {
    const rawItems = this.buildRawResumenItems();
    const modoEditarPago = this.puedeModificarPago() && this.pagoModificadoEnEdicion;
    const montoActual = (this.isDisabled || (this.puedeModificarPago() && !this.pagoModificadoEnEdicion))
      ? 0
      : this.redondearMoneda(Math.max(0, Number(this.reserva?.anticipo) || 0));
    let restante = montoActual;
    const cubiertoMap = new Map<string, number>();

    if (restante > 0 && this.selectedPagoKeys.length > 0) {
      for (const it of rawItems) {
        if (restante <= 0) break;
        const cap = modoEditarPago
          ? (this.pagoSeleccionManual ? this.getMontoInicialSeleccionItem(it) : it.monto)
          : it.saldoPrevio;
        if (this.selectedPagoKeys.includes(it.key) && cap > 0) {
          const cub = this.redondearMoneda(Math.min(restante, cap));
          cubiertoMap.set(it.key, cub);
          restante = this.redondearMoneda(restante - cub);
        }
      }
    }

    if (restante > 0) {
      for (const it of rawItems) {
        if (restante <= 0) break;
        const cap = modoEditarPago ? it.monto : it.saldoPrevio;
        const yaCubierto = cubiertoMap.get(it.key) || 0;
        const disponible = this.redondearMoneda(Math.max(0, cap - yaCubierto));
        if (disponible > 0) {
          const extra = this.redondearMoneda(Math.min(restante, disponible));
          cubiertoMap.set(it.key, this.redondearMoneda(yaCubierto + extra));
          restante = this.redondearMoneda(restante - extra);
        }
      }
    }

    return rawItems.map(it => {
      const cubiertoActual = cubiertoMap.get(it.key) || 0;
      const estaEnEdicion = modoEditarPago && (
        !this.pagoSeleccionManual || this.selectedPagoKeys.includes(it.key)
      );
      const pagadoMostrar = modoEditarPago
        ? (estaEnEdicion ? cubiertoActual : it.pagadoPrevio)
        : this.redondearMoneda(it.pagadoPrevio + cubiertoActual);
      const saldoMostrar = this.redondearMoneda(Math.max(0, it.monto - pagadoMostrar));
      return {
        ...it,
        cubiertoActual,
        pagadoMostrar,
        saldoMostrar
      };
    });
  }

  getSaldoPendientePrevioTotal(): number {
    const rawItems = this.buildRawResumenItems();
    return this.redondearMoneda(rawItems.reduce((acc, it) => acc + it.saldoPrevio, 0));
  }

  getResumenPagadoTotal(): number {
    const items = this.getResumenPagoItems();
    return this.redondearMoneda(items.reduce((acc, it) => acc + it.pagadoMostrar, 0));
  }

  getResumenSaldoTotal(): number {
    const items = this.getResumenPagoItems();
    return this.redondearMoneda(items.reduce((acc, it) => acc + it.saldoMostrar, 0));
  }

  hasPendingResumenItems(): boolean {
    if (this.puedeModificarPago()) {
      return this.buildRawResumenItems().some(it => it.monto > 0);
    }
    return this.buildRawResumenItems().some(it => it.monto > 0 && it.saldoPrevio > 0);
  }

  isAllResumenPaidOrSelected(): boolean {
    if (this.puedeModificarPago() && !this.pagoModificadoEnEdicion) {
      return false;
    }
    const items = this.getResumenPagoItems();
    const conMonto = items.filter(it => it.monto > 0);
    if (conMonto.length === 0) return false;
    return conMonto.every(it => it.saldoMostrar <= 0);
  }

  isPagoItemChecked(item: any): boolean {
    if (this.puedeModificarPago()) {
      if (!this.pagoModificadoEnEdicion) {
        return false;
      }
      return item.cubiertoActual > 0 || this.selectedPagoKeys.includes(item.key);
    }
    if (item.monto > 0 && item.saldoPrevio <= 0) {
      return true;
    }
    if (this.isDisabled) {
      return false;
    }
    return item.cubiertoActual > 0 || this.selectedPagoKeys.includes(item.key);
  }

  isPagoItemSelectedActive(item: any): boolean {
    if (this.isDisabled || !item || item.monto <= 0) {
      return false;
    }
    if (this.puedeModificarPago()) {
      if (!this.pagoModificadoEnEdicion) {
        return false;
      }
      return item.cubiertoActual > 0 || this.selectedPagoKeys.includes(item.key);
    }
    return item.saldoPrevio > 0 && (item.cubiertoActual > 0 || this.selectedPagoKeys.includes(item.key));
  }

  isMontoPagoRequerido(): boolean {
    if (this.isDisabled) return false;
    if (this.puedeModificarPago()) return false;
    return this.getSaldoPendientePrevioTotal() > 0;
  }

  isFormaPagoRequerida(): boolean {
    if (this.isDisabled) return false;
    const monto = this.redondearMoneda(this.reserva?.anticipo);
    return monto > 0 || this.isMontoPagoRequerido();
  }

  private asegurarFormaPagoPorDefecto(): void {
    if (!this.reserva.forma_pago_id && this.forma_pagos && this.forma_pagos.length > 0) {
      const efectivo = this.forma_pagos.find(f => f.descripcion && f.descripcion.toLowerCase().includes('efectivo'));
      this.reserva.forma_pago_id = efectivo ? efectivo.id : this.forma_pagos[0].id;
    }
  }

  toggleSeleccionPagoItem(item: any): void {
    if (this.isPagoItemDisabled(item)) {
      return;
    }
    this.activarEdicionPago();
    // Si había selección automática por escribir monto y no estaba en selectedPagoKeys, inicializar con los cubiertos actuales
    if (!this.pagoSeleccionManual && this.selectedPagoKeys.length === 0 && this.redondearMoneda(this.reserva.anticipo) > 0) {
      this.selectedPagoKeys = this.getResumenPagoItems()
        .filter(it => this.getCapacidadPagoItem(it) > 0 && it.cubiertoActual > 0)
        .map(it => it.key);
    }

    const idx = this.selectedPagoKeys.indexOf(item.key);
    if (idx !== -1) {
      this.selectedPagoKeys.splice(idx, 1);
    } else {
      this.selectedPagoKeys.push(item.key);
    }
    this.pagoSeleccionManual = true;
    this.recalcularMontoDesdeSeleccion();
  }

  toggleSeleccionTodosPago(checked: boolean): void {
    if (this.isDisabled) return;
    if (checked) {
      this.activarEdicionPago();
      const pendientes = this.buildRawResumenItems().filter(it => it.monto > 0 && this.getCapacidadPagoItem(it) > 0);
      this.selectedPagoKeys = pendientes.map(it => it.key);
      this.pagoSeleccionManual = true;
      this.recalcularMontoDesdeSeleccion();
    } else {
      this.selectedPagoKeys = [];
      this.pagoSeleccionManual = false;
      this.pagoModificadoEnEdicion = false;
      this.reserva.anticipo = null as any;
      this.reserva.detalle_anticipo = '';
    }
  }

  private recalcularMontoDesdeSeleccion(): void {
    const rawItems = this.buildRawResumenItems();
    const seleccionados = rawItems.filter(it => this.selectedPagoKeys.includes(it.key) && this.getCapacidadPagoItem(it) > 0);
    this.selectedPagoKeys = seleccionados.map(it => it.key);

    if (seleccionados.length === 0) {
      this.reserva.anticipo = null as any;
      this.reserva.detalle_anticipo = '';
      this.pagoSeleccionManual = false;
      this.pagoModificadoEnEdicion = false;
      return;
    }

    const totalSel = this.redondearMoneda(seleccionados.reduce((acc, it) => acc + this.getMontoInicialSeleccionItem(it), 0));
    this.reserva.anticipo = totalSel;

    if (seleccionados.length === 1) {
      this.reserva.detalle_anticipo = `Pago ${seleccionados[0].detalle}`;
    } else {
      this.reserva.detalle_anticipo = '';
    }
  }

  onMontoPagoInput(event: Event): void {
    if (this.isDisabled) return;
    const inputEl = event.target as HTMLInputElement;
    if (!inputEl || inputEl.value === '') return;

    const maxPermitido = this.getMaxMontoPago();
    const rawVal = Number(inputEl.value);
    if (isNaN(rawVal)) return;

    if (rawVal < 0) {
      this.aplicarLimiteMontoPago(0, inputEl);
      this.onMontoPagoChange(0);
      return;
    }

    if (maxPermitido >= 0 && rawVal > maxPermitido) {
      this.aplicarLimiteMontoPago(maxPermitido, inputEl);
      this.onMontoPagoChange(maxPermitido);
    }
  }

  private aplicarLimiteMontoPago(valor: number, inputEl?: HTMLInputElement): void {
    this.reserva.anticipo = valor;
    const el = inputEl || this.txtAnticipo?.nativeElement;
    if (el) {
      el.value = String(valor);
    }
    if (this.anticipoModel?.control) {
      this.anticipoModel.control.setValue(valor, { emitEvent: false });
      this.anticipoModel.control.updateValueAndValidity({ emitEvent: false });
    }
  }

  onMontoPagoChange(nuevoValor?: any): void {
    if (this.isDisabled) return;
    this.pagoSeleccionManual = false;

    const valorActual = nuevoValor !== undefined ? nuevoValor : this.reserva.anticipo;
    if (valorActual === null || valorActual === undefined || valorActual === '') {
      this.selectedPagoKeys = [];
      this.reserva.detalle_anticipo = '';
      this.pagoModificadoEnEdicion = false;
      return;
    }

    this.activarEdicionPago();

    let monto = Number(valorActual);
    if (isNaN(monto) || monto < 0) {
      this.aplicarLimiteMontoPago(0);
      monto = 0;
    }

    const maxPermitido = this.getMaxMontoPago();
    if (maxPermitido >= 0 && monto > maxPermitido) {
      monto = maxPermitido;
      this.aplicarLimiteMontoPago(maxPermitido);
    } else {
      monto = this.redondearMoneda(monto);
    }

    if (monto <= 0) {
      this.selectedPagoKeys = [];
      this.reserva.detalle_anticipo = '';
      return;
    }

    const pendientes = this.buildRawResumenItems().filter(it => this.getCapacidadPagoItem(it) > 0);
    let restante = monto;
    const cubiertos: typeof pendientes = [];
    for (const it of pendientes) {
      if (restante <= 0) break;
      const cub = this.redondearMoneda(Math.min(restante, this.getCapacidadPagoItem(it)));
      if (cub > 0) {
        cubiertos.push(it);
        restante = this.redondearMoneda(restante - cub);
      }
    }

    this.selectedPagoKeys = cubiertos.map(it => it.key);
    const glosaActual = (this.reserva.detalle_anticipo || '').trim();
    const esAutoGlosa = !glosaActual || glosaActual.startsWith('Pago ');
    if (esAutoGlosa) {
      this.reserva.detalle_anticipo = cubiertos.length === 1 ? `Pago ${cubiertos[0].detalle}` : '';
    }
  }

  private sincronizarSeleccionPagoTrasCambioCargos(): void {
    if (this.isDisabled) return;
    if (this.pagoSeleccionManual && this.selectedPagoKeys.length > 0) {
      this.recalcularMontoDesdeSeleccion();
      return;
    }
    if (this.reserva.anticipo !== null && this.reserva.anticipo !== undefined && (this.reserva.anticipo as any) !== '') {
      this.onMontoPagoChange();
    }
  }

  private generarPagosDetallePayload(): Array<{
    is_base: number;
    index: number;
    transaccion_id: number | null;
    monto: number;
    detalle: string;
  }> {
    const items = this.getResumenPagoItems().filter(it => it.cubiertoActual > 0);
    const cleanGlosa = (this.reserva.detalle_anticipo || '').trim().replace(/[-–—\s]+$/, '');

    return items.map(it => {
      let itemDetalle = '';
      if (cleanGlosa) {
        if (it.detalle && cleanGlosa.toLowerCase().includes(it.detalle.toLowerCase())) {
          itemDetalle = cleanGlosa;
        } else {
          itemDetalle = `${cleanGlosa} - ${it.detalle}`;
        }
      } else {
        itemDetalle = `Pago ${it.detalle}`;
      }
      return {
        is_base: it.is_base,
        index: it.index,
        transaccion_id: it.transaccion_id,
        monto: it.cubiertoActual,
        detalle: itemDetalle
      };
    });
  }

  calcularTotal() {
    const cantAdulto = Number(this.reserva.cantidad_adulto) || 0;
    const precioAdulto = Number(this.reserva.precio_unit_adulto) || 0;
    const cantNinio = Number(this.reserva.cantidad_ninio) || 0;
    const precioNinio = Number(this.reserva.precio_unit_ninio) || 0;

    const totalBase = (cantAdulto * precioAdulto) + (cantNinio * precioNinio);
    this.reserva.total = Math.max(0, Math.round(totalBase * 100) / 100);
    this.sincronizarSeleccionPagoTrasCambioCargos();
  }

  getTotalPagadoReal(): number {
    if (!this.reserva || !this.reserva.id || this.reserva.id <= 0) {
      return 0;
    }
    if (this.balance && this.balance() && this.balance().pago !== undefined && this.balance().pago !== null) {
      return this.redondearMoneda(this.balance().pago);
    }
    if (this.pagoRegistradoInfo && this.pagoRegistradoInfo.monto !== undefined) {
      return this.redondearMoneda(this.pagoRegistradoInfo.monto);
    }
    return 0;
  }

  getYaPagado(): number {
    if (!this.reserva || !this.reserva.id || this.reserva.id <= 0) {
      return 0;
    }
    const totalGeneral = this.getTotalGeneral();
    let pago = 0;
    if (this.balance && this.balance() && this.balance().pago !== undefined && this.balance().pago !== null) {
      pago = Number(this.balance().pago) || 0;
    } else if (this.pagoRegistradoInfo && this.pagoRegistradoInfo.monto !== undefined) {
      pago = Number(this.pagoRegistradoInfo.monto) || 0;
    } else if (this.reserva.saldo !== undefined && this.reserva.saldo !== null) {
      const saldo = Number(this.reserva.saldo) || 0;
      pago = Math.max(0, totalGeneral - saldo);
    }
    return Math.min(totalGeneral, Math.max(0, Number(pago.toFixed(2))));
  }

  validarAnticipo(): void {
    this.onMontoPagoChange();
  }

  focusFormaPagoAnticipo(): void {
    if (this.cboFormaPagoAnticipo?.focus) {
      this.cboFormaPagoAnticipo.focus();
    }
  }

  getSaldoCalculado(): number {
    return this.getResumenSaldoTotal();
  }

  onProductoChange(fila: TransaccionModel) {
    const productoSeleccionado = this.productos.find(p => p.id === fila.producto_id);
    if (productoSeleccionado) {
      fila.precio_unitario = productoSeleccionado.precio;
      this.calcularTotalTransaccion(fila);
    }
  }

  calcularTotalTransaccion(fila: TransaccionModel) {
    const cantidad = Number(fila.cantidad) || 0;
    const precio = Number(fila.precio_unitario) || 0;
    fila.total = cantidad * precio;
  }

  //BEGIN TRANSACCIONES

  inicializarNuevoServicio(): void {
    this.nuevoServicio = new TransaccionModel();
    this.nuevoServicio.cantidad = 1;
    this.nuevoServicio.precio_unitario = 0;
    this.nuevoServicio.total = 0;
    this.filtrarProductos();
  }

  filtrarProductos(): void {
    if (this.nuevoServicio.categoria_id) {
      this.productos_filtrados = this.productos.filter(p => p.categoria_id === this.nuevoServicio.categoria_id);
    } else {
      this.productos_filtrados = [...this.productos];
    }
    if (this.nuevoServicio.producto_id && !this.productos_filtrados.some(p => p.id === this.nuevoServicio.producto_id)) {
      this.nuevoServicio.producto_id = null;
      this.nuevoServicio.precio_unitario = 0;
      this.nuevoServicio.total = 0;
    }
  }

  onProductoServicioChange(event: any): void {
    const selectedId = event?.value !== undefined ? event.value : event;
    const selectedProducto = event?.object || this.productos.find(p => p.id === selectedId);
    if (selectedProducto) {
      this.nuevoServicio.producto_id = selectedProducto.id;
      this.nuevoServicio.descripcion = selectedProducto.descripcion;
      this.nuevoServicio.categoria_id = selectedProducto.categoria_id;
      this.nuevoServicio.precio_unitario = Number(selectedProducto.precio) || 0;
      if (!this.nuevoServicio.cantidad || this.nuevoServicio.cantidad <= 0) {
        this.nuevoServicio.cantidad = 1;
      }
      this.calcularTotalNuevoServicio();
    }
  }

  calcularTotalNuevoServicio(): void {
    const cantidad = Number(this.nuevoServicio.cantidad) || 0;
    const precio = Number(this.nuevoServicio.precio_unitario) || 0;
    this.nuevoServicio.total = Math.round((cantidad * precio) * 100) / 100;
  }

  agregarServicioAdicional(): void {
    if (!this.nuevoServicio.producto_id) {
      this.alertService.show("Seleccione un producto", { duration: 3000, type: 'info' });
      return;
    }
    const cantidad = Number(this.nuevoServicio.cantidad) || 0;
    if (cantidad <= 0) {
      this.alertService.show("La cantidad debe ser mayor a 0", { duration: 3000, type: 'info' });
      return;
    }
    const precio = Number(this.nuevoServicio.precio_unitario) || 0;
    if (precio < 0) {
      this.alertService.show("El monto no puede ser negativo", { duration: 3000, type: 'info' });
      return;
    }

    this.calcularTotalNuevoServicio();

    // Si la reserva ya fue guardada en BD
    if (this.reserva && this.reserva.id > 0) {
      this.isProcessingServicio = true;
      const itemAGuardar = { ...this.nuevoServicio, reserva_id: this.reserva.id };
      this.transaccionService.crear(itemAGuardar).subscribe({
        next: (res) => {
          this.isProcessingServicio = false;
          if (res.correcto) {
            const data = JSON.parse(res.dato);
            this.reserva.transacciones = data.transacciones as TransaccionModel[];
            this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
            this.balance.set(data.balance);
            this.reserva.saldo = data.balance.saldo;
            if (this.items) {
              this.items.update({ id: this.reserva.id, saldo: this.reserva.saldo });
            }
            this.comunicacionService.executeActionReserva.set(true);
            this.comunicacionService.loadBitacoraSignal.set({ reserva_id: this.reserva.id, trigger: Date.now() });
            this.comunicacionService.loadPagoSignal.set({
              reserva_id: this.reserva.id,
              origen: 'reserva-form',
              balance: data.balance,
              trigger: Date.now()
            });
            this.inicializarNuevoServicio();
          } else {
            this.alertService.show(res.mensaje, { duration: 5000, type: 'info' });
          }
        },
        error: (err) => {
          this.isProcessingServicio = false;
          console.error(err);
          this.alertService.show("Error al guardar el servicio adicional", { duration: 5000, type: 'info' });
        }
      });
    } else {
      // Para reserva nueva (aún no guardada)
      this.isProcessingServicio = true;
      if (!this.reserva.transacciones) {
        this.reserva.transacciones = [];
      }
      this.reserva.transacciones.push({ ...this.nuevoServicio });
      this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
      this.inicializarNuevoServicio();
      setTimeout(() => {
        this.isProcessingServicio = false;
      }, 300);
    }
  }

  abrirModalCatalogoProducto(): void {
    const dialogRef = this.dialog.open(CatalogoProductoModalComponent, {
      data: {
        productos: this.productos,
        categorias: this.categorias,
        productoSeleccionadoId: this.nuevoServicio?.producto_id || null,
        onAgregarItem: (item: CatalogoItemResultado) => {
          return this.agregarServicioDesdeItem(item);
        }
      },
      width: '95vw',
      maxWidth: '850px',
      disableClose: false
    });

    dialogRef.afterClosed().subscribe((itemSeleccionado: CatalogoItemResultado | null) => {
      if (itemSeleccionado) {
        this.agregarServicioDesdeItem(itemSeleccionado);
      }
    });
  }

  agregarServicioDesdeItem(item: CatalogoItemResultado): Promise<boolean> {
    return new Promise((resolve) => {
      this.isVisibleServiciosExtra = true;
      this.nuevoServicio.producto_id = item.producto_id;
      this.nuevoServicio.descripcion = item.descripcion;
      this.nuevoServicio.categoria_id = item.categoria_id;
      this.nuevoServicio.cantidad = item.cantidad;
      this.nuevoServicio.precio_unitario = item.precio_unitario;
      this.nuevoServicio.total = item.total;

      if (this.reserva && this.reserva.id > 0) {
        this.isProcessingServicio = true;
        const itemAGuardar = { ...this.nuevoServicio, reserva_id: this.reserva.id };
        this.transaccionService.crear(itemAGuardar).subscribe({
          next: (res) => {
            this.isProcessingServicio = false;
            if (res.correcto) {
              const data = JSON.parse(res.dato);
              this.reserva.transacciones = data.transacciones as TransaccionModel[];
              this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
              this.balance.set(data.balance);
              this.reserva.saldo = data.balance.saldo;
              if (this.items) {
                this.items.update({ id: this.reserva.id, saldo: this.reserva.saldo });
              }
              this.comunicacionService.executeActionReserva.set(true);
              this.comunicacionService.loadBitacoraSignal.set({ reserva_id: this.reserva.id, trigger: Date.now() });
              this.comunicacionService.loadPagoSignal.set({
                reserva_id: this.reserva.id,
                origen: 'reserva-form',
                balance: data.balance,
                trigger: Date.now()
              });
              this.alertService.show(`"${item.descripcion}" agregado con éxito`, { duration: 3000, type: 'success' });
              this.inicializarNuevoServicio();
              resolve(true);
            } else {
              this.alertService.show(res.mensaje, { duration: 5000, type: 'info' });
              resolve(false);
            }
          },
          error: (err) => {
            this.isProcessingServicio = false;
            console.error(err);
            this.alertService.show("Error al guardar el servicio adicional", { duration: 5000, type: 'info' });
            resolve(false);
          }
        });
      } else {
        if (!this.reserva.transacciones) {
          this.reserva.transacciones = [];
        }
        this.reserva.transacciones.push({ ...this.nuevoServicio });
        this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
        this.sincronizarSeleccionPagoTrasCambioCargos();
        this.alertService.show(`"${item.descripcion}" agregado a la lista`, { duration: 3000, type: 'success' });
        this.inicializarNuevoServicio();
        resolve(true);
      }
    });
  }

  eliminarItemResumen(item: { is_base: number; index: number; transaccion_id: number | null; pagadoPrevio?: number }, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.isDisabled || item.is_base === 1) return;
    if ((Number(item.pagadoPrevio) || 0) > 0) {
      this.alertService.show("No se puede eliminar un producto o servicio que ya tiene un pago registrado", { duration: 4000, type: 'warning' });
      return;
    }
    const lista = Array.isArray(this.reserva?.transacciones) ? this.reserva.transacciones : [];
    const target = item.index >= 0 && item.index < lista.length ? lista[item.index] : null;
    if (target) {
      this.eliminarServicioAdicional(item.index, target);
    }
  }

  eliminarServicioAdicional(index: number, item: TransaccionModel): void {
    if (this.isDisabled) return;

    if (item.id && item.id > 0) {
      const detalles = this.balance()?.detalles || [];
      const detalleItem = detalles.find((d: any) => Number(d.transaccion_id || d.id) === Number(item.id));
      if (detalleItem && (Number(detalleItem.pagado) || 0) > 0) {
        this.alertService.show("No se puede eliminar un producto o servicio que ya tiene un pago registrado", { duration: 4000, type: 'warning' });
        return;
      }
    }

    const dialogRef = this.dialog.open(ConfirmarEliminarComponent, {
      width: '250px',
      enterAnimationDuration: '0ms',
      exitAnimationDuration: '0ms',
      data: item.id || index
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (item.id && item.id > 0) {
          this.transaccionService.eliminar(item.id).subscribe({
            next: (res) => {
              if (res.correcto) {
                const data = JSON.parse(res.dato);
                this.reserva.transacciones = data.transacciones as TransaccionModel[];
                this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
                if (data.balance) {
                  this.balance.set(data.balance);
                  this.reserva.saldo = data.balance.saldo;
                }
                this.sincronizarSeleccionPagoTrasCambioCargos();
                if (this.items && this.reserva?.id) {
                  try {
                    const esMismoDia = moment(this.reserva.fecha_ini).isSame(moment(this.reserva.fecha_fin), 'day');
                    const esFD = this.isFullDay() || esMismoDia;
                    const timelineStart = esFD ? moment(this.reserva.fecha_ini).format("YYYY-MM-DD 03:00") : moment(this.reserva.fecha_ini).format("YYYY-MM-DD 13:00");
                    const timelineEnd = esFD ? moment(this.reserva.fecha_ini).format("YYYY-MM-DD 21:00") : moment(this.reserva.fecha_fin).format("YYYY-MM-DD 11:00");
                    this.items.update({
                      id: this.reserva.id,
                      correlativo: this.reserva.correlativo,
                      cliente: this.reserva.cliente,
                      start: timelineStart,
                      end: timelineEnd,
                      group: this.reserva.habitacion_id,
                      className: this.reserva.color,
                      saldo: this.reserva.saldo
                    });
                  } catch (e) {
                    console.warn("Error updating timeline item", e);
                  }
                }
                this.comunicacionService.executeActionReserva.set(true);
                this.comunicacionService.loadBitacoraSignal.set({ reserva_id: this.reserva.id, trigger: Date.now() });
                this.comunicacionService.loadPagoSignal.set({
                  reserva_id: this.reserva.id,
                  origen: 'reserva-form',
                  balance: data.balance,
                  trigger: Date.now()
                });
                this.alertService.show("Servicio adicional eliminado", { duration: 3000, type: 'success' });
              } else {
                this.alertService.show(res.mensaje, { duration: 5000, type: 'info' });
              }
            },
            error: (err) => {
              console.error(err);
              this.alertService.show("Error al eliminar servicio adicional", { duration: 5000, type: 'info' });
            }
          });
        } else {
          this.reserva.transacciones.splice(index, 1);
          this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
          this.selectedPagoKeys = [];
          this.sincronizarSeleccionPagoTrasCambioCargos();
          this.alertService.show("Servicio adicional removido de la lista", { duration: 3000, type: 'success' });
        }
      }
    });
  }

  getTotalServiciosAdicionales(): number {
    if (!this.reserva?.transacciones || this.reserva.transacciones.length === 0) return 0;
    return this.reserva.transacciones.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  }

  getTotalGeneral(): number {
    const totalPrecios = Number(this.reserva?.total) || 0;
    const totalServicios = this.getTotalServiciosAdicionales();
    return Math.round((totalPrecios + totalServicios) * 100) / 100;
  }

  getPagoResumen(): number {
    if (this.reserva?.id && this.reserva.id > 0) {
      return this.isEditReserva
        ? Number((Number(this.reserva?.anticipo) || 0).toFixed(2))
        : this.getYaPagado();
    }
    return Number((Number(this.reserva?.anticipo) || 0).toFixed(2));
  }

  cargarDatosTransaccion(reserva_id: number) {
    forkJoin({
      transacciones: this.transaccionService.listarTransaccionesPorReservaId(reserva_id),
    }).subscribe({
      next: (res) => {
        this.reserva.transacciones = res.transacciones;
        this.dataSourceTransaccion = new MatTableDataSource<TransaccionModel>(this.reserva.transacciones);
        this.dataSourceTransaccion.paginator = this.paginator;
        if (this.reserva.transacciones && this.reserva.transacciones.length > 0) {
          this.isVisibleServiciosExtra = true;
        }
      }
    });
  }

  //END TRANSACCIONES     

  bloquearNegativos(event: KeyboardEvent): void {
    if (event.key === '-' || event.key === '+' || event.key === '.' || event.key === ',' || event.key === 'e' || event.key === 'E') {
      event.preventDefault();
    }
  }

  bloquearSignosNegativos(event: KeyboardEvent): void {
    if (event.key === '-' || event.key === '+' || event.key === 'e' || event.key === 'E') {
      event.preventDefault();
    }
  }

  private aplicarDatosPagos(pagos?: any[], balanceData?: any, forzarActualizacionEdicion: boolean = false): void {
    if (Array.isArray(pagos)) {
      const pagosOrdenados = [...pagos].sort((a: any, b: any) => Number(a.id) - Number(b.id));
      const primerPago = pagosOrdenados[0] || null;
      const totalPagado = pagosOrdenados.reduce((sum: number, p: any) => sum + (Number(p.monto) || 0), 0);
      const fpId = primerPago?.forma_pago_id ? Number(primerPago.forma_pago_id) : null;
      const fpDesc = primerPago ? (primerPago.forma_pago || this.forma_pagos.find(f => Number(f.id) === fpId)?.descripcion || '') : '';
      this.pagoRegistradoInfo = {
        id: primerPago?.id || null,
        forma_pago_id: fpId,
        forma_pago_desc: fpDesc,
        detalle: primerPago?.detalle || '',
        monto: Number(totalPagado.toFixed(2))
      };
    }
    if (balanceData) {
      this.balance.set(balanceData);
      if (balanceData.saldo !== undefined && balanceData.saldo !== null) {
        this.reserva.saldo = Number(balanceData.saldo);
      }
    }
    if (this.puedeModificarPago() && (!this.pagoEditInicializado || forzarActualizacionEdicion)) {
      this.inicializarDatosPagoParaEdicion();
      if (this.reserva.anticipo !== null && this.reserva.anticipo !== undefined) {
        this.aplicarLimiteMontoPago(Number(this.reserva.anticipo));
      } else if (this.txtAnticipo?.nativeElement) {
        this.txtAnticipo.nativeElement.value = '';
        this.anticipoModel?.control?.setValue(null, { emitEvent: false });
      }
      this.pagoEditInicializado = true;
    }
    this.cdr.detectChanges();
  }

  cargarDatosPagos(reserva_id: number, emitirSignal: boolean = false, forzarActualizacionEdicion: boolean = false): void {
    if (!reserva_id || reserva_id <= 0) return;
    this.transaccionPagoService.pagos(reserva_id).subscribe({
      next: (res) => {
        if (res?.dato) {
          try {
            const data_pagos = typeof res.dato === 'string' ? JSON.parse(res.dato) : res.dato;
            this.aplicarDatosPagos(data_pagos?.pagos, data_pagos?.balance, forzarActualizacionEdicion);
            if (emitirSignal) {
              this.comunicacionService.loadPagoSignal.set({
                reserva_id,
                origen: 'reserva-form',
                balance: data_pagos?.balance,
                pagos: data_pagos?.pagos,
                trigger: Date.now()
              });
            }
          } catch (e) {
            console.error("Error al procesar datos de pagos en reserva-form:", e);
          }
        }
      },
      error: (err) => {
        console.error("Error al consultar pagos de reserva:", err);
      }
    });
  }

  onComprobanteSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }
    const file = input.files[0];

    if (!file.type || !file.type.startsWith('image/')) {
      this.alertService.show('Solo se permiten archivos de imagen (JPG, PNG, WEBP, etc.)', { duration: 4000, type: 'warning' });
      input.value = '';
      return;
    }

    this.comprimirImagenComprobante(file).then(({ file: optimizedFile, previewUrl }) => {
      this.comprobanteFile = optimizedFile;
      this.comprobanteNombre = optimizedFile.name;
      this.eliminarComprobanteFlag = false;
      this.comprobantePreviewUrl = previewUrl;
      this.cdr.detectChanges();
    }).catch(() => {
      this.comprobanteFile = file;
      this.comprobanteNombre = file.name;
      this.eliminarComprobanteFlag = false;

      const reader = new FileReader();
      reader.onload = () => {
        this.comprobantePreviewUrl = reader.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    });
  }

  private comprimirImagenComprobante(file: File, maxDimension: number = 1200, quality: number = 0.75): Promise<{ file: File; previewUrl: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const img = new Image();
        img.onerror = () => reject(new Error('No se pudo cargar la imagen'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            const ratio = Math.min(maxDimension / width, maxDimension / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('No se pudo inicializar el canvas'));
            return;
          }

          // Fondo blanco para convertir transparencias (PNG/WEBP) a JPG limpiamente
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('No se pudo comprimir la imagen'));
                return;
              }
              const baseName = file.name.replace(/\.[^/.]+$/, '') || 'comprobante';
              const optimizedFile = new File([blob], `${baseName}.jpg`, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              const previewUrl = canvas.toDataURL('image/jpeg', quality);
              resolve({ file: optimizedFile, previewUrl });
            },
            'image/jpeg',
            quality
          );
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  eliminarComprobante(input?: HTMLInputElement): void {
    this.comprobanteFile = null;
    this.comprobantePreviewUrl = null;
    this.comprobanteNombre = '';
    if (this.reserva && this.reserva.id > 0) {
      this.eliminarComprobanteFlag = true;
      this.reserva.comprobante_pago = null;
      this.reserva.comprobante_pago_base64 = null;
    }
    if (input) {
      input.value = '';
    }
  }

  abrirComprobanteModal(): void {
    if (this.comprobantePreviewUrl) {
      this.mostrarComprobanteModal = true;
    }
  }

  cerrarComprobanteModal(): void {
    this.mostrarComprobanteModal = false;
  }

  private validarDisponibilidadHabitacionesSeleccionadas(): boolean {
    const newIni = moment(this.reserva.fecha_ini).format('YYYY-MM-DD');
    const newFin = moment(this.reserva.fecha_fin).format('YYYY-MM-DD');

    if (newFin < newIni) {
      this.alertService.show('La fecha final no puede ser menor a la fecha inicial.', { duration: 5000, type: 'warning' });
      return false;
    }

    const habIds = (this.reserva.habitacion_ids && this.reserva.habitacion_ids.length > 0)
      ? Array.from(new Set(this.reserva.habitacion_ids.map(id => Number(id))))
      : [Number(this.reserva.habitacion_id)];

    const currentReservaId = Number(this.reserva.id) || 0;
    const currentGrupoId = Number(this.reserva.grupo_id) || 0;

    for (const habId of habIds) {
      if (!habId) continue;
      const habObj = this.habitaciones?.find(h => Number(h.id) === habId);
      if (habObj && (this.isFullDay(habObj) || this.isCamping(habObj))) {
        continue;
      }

      const ocupada = (this.reservas || []).some((r: any) => {
        if (Number(r.habitacion_id) !== habId) return false;
        const estadoId = Number(r.estado_reserva_id);
        if (estadoId !== 1 && estadoId !== 2) return false;

        if (currentReservaId > 0) {
          if (Number(r.id) === currentReservaId) return false;
          if (currentGrupoId > 0 && Number(r.grupo_id) === currentGrupoId) return false;
        }

        const exIni = moment(r.fecha_ini).format('YYYY-MM-DD');
        const exFin = moment(r.fecha_fin).format('YYYY-MM-DD');

        if (newIni === newFin) {
          return exIni <= newIni && exFin >= newIni;
        }
        if (exIni === exFin) {
          return exIni >= newIni && exIni <= newFin;
        }
        return exIni < newFin && exFin > newIni;
      });

      if (ocupada) {
        const nro = habObj?.nro_habitacion || habId;
        this.alertService.show(`La habitación ${nro} no está disponible en las fechas indicadas.`, { duration: 5000, type: 'warning' });
        return false;
      }
    }

    return true;
  }

}

