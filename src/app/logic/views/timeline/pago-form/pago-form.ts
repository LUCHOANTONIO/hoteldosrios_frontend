//MODELS
import { MovimientoModel } from '../../../models/movimiento.model';
import { ReservaModel } from '../../../models/reserva.model';
import { HabitacionModel } from '../../../models/habitacion.model';

//SERVICES
import { AlertService } from '../../../../base/services/local/alert.service';
import { MovimientoService } from '../../../services/movimiento.service';
import { BalanceService } from '../../../services/balance.service';
import { DocumentoService } from '../../../services/documento.service';
import { ComunicacionService } from '../../../services/local/comunicacion.service';
import { PermisoService } from '../../../../base/services/permiso.service';

//DIRECTIVAS
import { PreventEnterSubmitDirective } from '../../../../base/shared/directives/prevent-enter-submit.directive';
import { PreventEnterSelectDirective } from '../../../../base/shared/directives/prevent-enter-select.directive';
import { BotonGuardarDirective } from '../../../../base/shared/directives/boton-guardar.directive';

//ANGULAR
import { Component, ChangeDetectorRef, effect, Input, OnInit, ViewChild } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule, NgForm} from '@angular/forms';

//ANGULAR MATERIAL
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormaPagoModel } from '../../../models/forma_pago.model';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatTableDataSource } from '@angular/material/table';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';

//COMPONENT
import { PdfViewerComponent } from '../../../shared/views/pdf-viewer/pdf-viewer';
import moment from 'moment';
import { ConfirmarEliminarComponent } from '../../../../base/shared/views/confirmar-eliminar/confirmar-eliminar';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-pago-form',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    // Directivas personalizadas
    PreventEnterSubmitDirective,
    PreventEnterSelectDirective,  
    BotonGuardarDirective,
  
    // Módulos de Angular Material
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatIconModule,
    MatTabsModule,
    FormsModule,
    MatDialogModule, 
    MatCardModule,   
    MatPaginatorModule,
    MatTableModule,
    MatCheckboxModule,
  ],
  templateUrl: './pago-form.html',
  styleUrl: './pago-form.scss'
})
export class PagoFormComponent implements OnInit {
  @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective; 
  @Input() reserva!: ReservaModel; 
  @Input() habitaciones: HabitacionModel[] = [];
  @Input() forma_pagos!: FormaPagoModel[];
  @Input() items!:any;
   
  //Pagos
  transaccion_pago:MovimientoModel=new MovimientoModel(); 
  transaccion_pagos:MovimientoModel[]=[];
  selectedTransacciones: any[] = [];
     
  balance:any; //Variable signal cargado desde constructor

  //Comprobante              
  dialogVoucherRef: any;

  // mostrar botones segun permisos
  mostrar_btn_destroy:boolean=false;
  isLoadingPdf: boolean = false;
  isProcessing: boolean = false;

  //Pagos
  displayedColumnsPagos: string[] = ['actions', 'fecha','usuario', 'detalle', 'monto'];
  dataSourceMovimientos : MatTableDataSource<MovimientoModel>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  
  constructor(
    private dialog: MatDialog,
    private alertService: AlertService,
    private documentoService: DocumentoService,
    private balanceService: BalanceService,
    private transaccionPagoService: MovimientoService,    
    private comunicacionService: ComunicacionService,
    private permisoService:PermisoService,
    private cdr: ChangeDetectorRef
  ) {
     this.balance = this.balanceService.balance; 
     
     effect(()=>{
        let permisos=this.permisoService.permisos();
        if(permisos.length>0){
          this.mostrar_btn_destroy=permisos.find(p=>p.nombre=='ELIMINAR RESERVA CALENDARIO')?true:false;
        }
      });

     let inicializadoSyncPago = false;
     effect(() => {
        const sync = this.comunicacionService.loadPagoSignal();
        if (!inicializadoSyncPago) {
          inicializadoSyncPago = true;
          return;
        }
        if (sync.reserva_id !== null && sync.origen !== 'pago-form') {
          if (this.reserva && Number(this.reserva.id) === Number(sync.reserva_id)) {
            this.aplicarSincronizacionPago(sync);
          }
        }
     });
  }

  ngOnInit() {
    setTimeout(() => {
        if (this.reserva) {           
           this.cargarDatos();
        }
    });
  }

  isAllPaid(): boolean {
    const detalles = this.balance()?.detalles;
    if (!detalles || detalles.length === 0) return false;
    return detalles.every((item: any) => this.redondearMoneda(item.saldo) <= 0);
  }

  isItemChecked(item: any): boolean {
    if (this.redondearMoneda(item.saldo) <= 0) {
      return true;
    }
    return this.selectedTransacciones.some(t => t.id === item.id);
  }

  isItemSelectedActive(item: any): boolean {
    return this.redondearMoneda(item.saldo) > 0 && this.selectedTransacciones.some(t => t.id === item.id);
  }

  isFullDayReserva(): boolean {
    const tipo = ((this.reserva as any)?.tipo_habitacion || '').trim().toUpperCase();
    const desc = ((this.reserva as any)?.descripcion || '').trim().toUpperCase();
    return tipo.includes('FULL DAY') || tipo.includes('FULLDAY') || desc.includes('FULL DAY') || desc.includes('FULLDAY');
  }

  isCampingReserva(): boolean {
    const tipo = ((this.reserva as any)?.tipo_habitacion || '').trim().toUpperCase();
    const desc = ((this.reserva as any)?.descripcion || '').trim().toUpperCase();
    return tipo.includes('CAMPING') || desc.includes('CAMPING');
  }

  isReservaGrupal(): boolean {
    const habIds = Array.isArray(this.reserva?.habitacion_ids) ? this.reserva.habitacion_ids : [];
    return !!(this.reserva?.grupo_id || this.reserva?.is_grupal || habIds.length > 1);
  }

  private getHabitacionesGrupoOrdenadas(): HabitacionModel[] {
    const habIds = Array.isArray(this.reserva?.habitacion_ids)
      ? this.reserva.habitacion_ids.map(id => Number(id)).filter(id => id > 0)
      : [];
    if (habIds.length === 0 || !Array.isArray(this.habitaciones) || this.habitaciones.length === 0) {
      return [];
    }
    const seleccionadas = this.habitaciones.filter(h => habIds.includes(Number(h.id)));
    return [...seleccionadas].sort((a, b) => {
      const nroA = parseInt(a.nro_habitacion || '', 10);
      const nroB = parseInt(b.nro_habitacion || '', 10);
      if (!isNaN(nroA) && !isNaN(nroB) && nroA !== nroB) {
        return nroA - nroB;
      }
      return String(a.nro_habitacion || '').localeCompare(String(b.nro_habitacion || ''), undefined, { numeric: true });
    });
  }

  private getDetalleBaseGrupal(): string | null {
    if (!this.isReservaGrupal()) {
      return null;
    }
    const habsGrupo = this.getHabitacionesGrupoOrdenadas();
    if (habsGrupo.length === 0) {
      return null;
    }
    if (this.isFullDayReserva() || this.isCampingReserva()) {
      const descs = Array.from(
        new Set(
          habsGrupo
            .map(h => String(h.descripcion || '').trim().toUpperCase())
            .filter(Boolean)
        )
      );
      if (descs.length > 0) {
        return descs.join(', ');
      }
      return this.isFullDayReserva() ? 'FULL DAY' : 'CAMPING';
    }
    const nros = Array.from(
      new Set(
        habsGrupo
          .map(h => String(h.nro_habitacion || h.descripcion || '').trim())
          .filter(Boolean)
      )
    );
    return nros.length > 0 ? `HABITACION ${nros.join(', ')}` : null;
  }

  getDetalleItem(item: any): string {
    const raw = (item?.detalle || '').trim();
    const esItemBase = Number(item?.is_base) === 1 || /^HABITACI[OÓ]N\b/i.test(raw);
    if (esItemBase) {
      if (this.isReservaGrupal()) {
        if (raw && raw.includes(',')) {
          return raw;
        }
        const detalleGrupal = this.getDetalleBaseGrupal();
        if (detalleGrupal) {
          return detalleGrupal;
        }
        if (raw) {
          return raw;
        }
      }
      if (this.isFullDayReserva()) {
        if (raw && !/^HABITACI[OÓ]N\b/i.test(raw)) {
          return raw;
        }
        const desc = ((this.reserva as any)?.descripcion || '').trim().toUpperCase();
        return desc || 'FULL DAY';
      }
      if (this.isCampingReserva()) {
        if (raw && !/^HABITACI[OÓ]N\b/i.test(raw)) {
          return raw;
        }
        const desc = ((this.reserva as any)?.descripcion || '').trim().toUpperCase();
        return desc || 'CAMPING';
      }
    }
    return raw || 'HABITACION';
  }

  private redondearMoneda(valor: any): number {
    if (valor === null || valor === undefined || valor === '') return 0;
    const limpio = typeof valor === 'string' ? valor.replace(',', '.') : valor;
    const num = Number(limpio);
    if (isNaN(num)) return 0;
    const redondeado = Math.round((num + Number.EPSILON) * 100) / 100;
    return redondeado === 0 ? 0 : redondeado;
  }

  normalizarBalanceDetalles(balanceData: any): any {
    if (!balanceData || !Array.isArray(balanceData.detalles)) {
      return balanceData;
    }
    const currentReservaId = Number(this.reserva?.id) || 0;
    const detallesFiltrados = balanceData.detalles.filter((d: any) => {
      if (Number(d?.is_base) === 1) {
        return true;
      }
      if (currentReservaId > 0 && d?.reserva_id !== undefined && d?.reserva_id !== null) {
        return Number(d.reserva_id) === currentReservaId;
      }
      return true;
    });

    const detallesNormalizados = detallesFiltrados.map((d: any) => ({
      ...d,
      monto: this.redondearMoneda(d.monto),
      pagado: this.redondearMoneda(d.pagado),
      saldo: this.redondearMoneda(d.saldo),
      detalle: this.getDetalleItem(d)
    }));

    const huboFiltrado = detallesFiltrados.length !== balanceData.detalles.length;
    const totalCalc = huboFiltrado
      ? this.redondearMoneda(detallesNormalizados.reduce((acc: number, item: any) => acc + item.monto, 0))
      : this.redondearMoneda(balanceData.total);
    const pagoCalc = huboFiltrado
      ? this.redondearMoneda(detallesNormalizados.reduce((acc: number, item: any) => acc + item.pagado, 0))
      : this.redondearMoneda(balanceData.pago);
    const saldoCalc = huboFiltrado
      ? this.redondearMoneda(totalCalc - pagoCalc)
      : this.redondearMoneda(balanceData.saldo);

    return {
      ...balanceData,
      total: totalCalc,
      pago: pagoCalc,
      saldo: saldoCalc,
      detalles: detallesNormalizados
    };
  }

  onMontoChange() {
    const monto = this.redondearMoneda(this.transaccion_pago.monto);
    this.selectedTransacciones = [];

    if (monto <= 0) {
      this.transaccion_pago.transaccion_id = null;
      this.transaccion_pago.transacciones = [];
      this.transaccion_pago.detalle = '';
      return;
    }

    const detalles = this.balance()?.detalles || [];
    // Filtrar los registros con saldo pendiente > 0, en orden del primer registro al final
    const pendientes = detalles.filter((d: any) => this.redondearMoneda(d.saldo) > 0);

    let restante = monto;
    const transaccionesParaPago: any[] = [];
    const detallesNombres: string[] = [];

    for (const item of pendientes) {
      if (restante <= 0) {
        break;
      }
      const saldoItem = this.redondearMoneda(item.saldo);
      const cubierto = this.redondearMoneda(Math.min(restante, saldoItem));
      const detalleTexto = this.getDetalleItem(item);

      this.selectedTransacciones.push(item);
      transaccionesParaPago.push({
        transaccion_id: item.id,
        monto: cubierto,
        detalle: 'Pago ' + detalleTexto
      });
      detallesNombres.push(detalleTexto);

      restante = this.redondearMoneda(restante - cubierto);
    }

    this.transaccion_pago.transacciones = transaccionesParaPago;
    this.transaccion_pago.transaccion_id = transaccionesParaPago[0]?.transaccion_id || null;
    if (this.selectedTransacciones.length > 1) {
      this.transaccion_pago.detalle = ''; // En blanco cuando son varias opciones
    } else if (this.selectedTransacciones.length === 1) {
      this.transaccion_pago.detalle = 'Pago ' + this.getDetalleItem(this.selectedTransacciones[0]);
    } else {
      this.transaccion_pago.detalle = '';
    }
  }

  toggleSeleccion(item: any) {
    if (this.redondearMoneda(item.saldo) <= 0) {
      return;
    }
    const idx = this.selectedTransacciones.findIndex(t => t.id === item.id);
    if (idx !== -1) {
      this.selectedTransacciones.splice(idx, 1);
    } else {
      this.selectedTransacciones.push(item);
    }

    this.recalcularDesdeSeleccion();
  }

  recalcularDesdeSeleccion() {
    if (this.selectedTransacciones.length === 0) {
      this.transaccion_pago.monto = null as any;
      this.transaccion_pago.transaccion_id = null;
      this.transaccion_pago.detalle = '';
      this.transaccion_pago.transacciones = [];
      return;
    }

    let totalSeleccionado = 0;
    const transaccionesParaPago: any[] = [];

    for (const item of this.selectedTransacciones) {
      const saldoItem = this.redondearMoneda(item.saldo);
      const detalleTexto = this.getDetalleItem(item);
      totalSeleccionado = this.redondearMoneda(totalSeleccionado + saldoItem);
      transaccionesParaPago.push({
        transaccion_id: item.id,
        monto: saldoItem,
        detalle: 'Pago ' + detalleTexto
      });
    }

    this.transaccion_pago.monto = totalSeleccionado;
    this.transaccion_pago.transacciones = transaccionesParaPago;
    this.transaccion_pago.transaccion_id = transaccionesParaPago[0]?.transaccion_id || null;
    if (this.selectedTransacciones.length > 1) {
      this.transaccion_pago.detalle = ''; // En blanco cuando son varias opciones
    } else if (this.selectedTransacciones.length === 1) {
      this.transaccion_pago.detalle = 'Pago ' + this.getDetalleItem(this.selectedTransacciones[0]);
    } else {
      this.transaccion_pago.detalle = '';
    }
  }

  generarTransaccionesParaPago(userGlosa: string): any[] {
    const monto = this.redondearMoneda(this.transaccion_pago.monto);
    let restante = monto;
    const transacciones: any[] = [];

    const cleanGlosa = (userGlosa || '').trim().replace(/[-–—\s]+$/, '');

    for (const item of this.selectedTransacciones) {
      if (restante <= 0) break;
      const saldoItem = this.redondearMoneda(item.saldo);
      const cubierto = this.redondearMoneda(Math.min(restante, saldoItem));
      const detalleTexto = this.getDetalleItem(item);

      let itemDetalle = '';
      if (cleanGlosa) {
        if (detalleTexto && cleanGlosa.toLowerCase().includes(detalleTexto.toLowerCase())) {
          itemDetalle = cleanGlosa;
        } else {
          itemDetalle = `${cleanGlosa} - ${detalleTexto}`;
        }
      } else {
        itemDetalle = `Pago ${detalleTexto}`;
      }

      transacciones.push({
        transaccion_id: item.id,
        monto: cubierto,
        detalle: itemDetalle
      });

      restante = this.redondearMoneda(restante - cubierto);
    }

    return transacciones;
  }

  submitPago(f: NgForm) {
      if (this.selectedTransacciones.length === 0) {
          this.alertService.show("Debe ingresar un monto o seleccionar una opción para realizar el pago", { duration: 3000, type: 'info' });
          return;
      }
      if (f.valid) {
          const montoNum = this.redondearMoneda(this.transaccion_pago.monto);
          if (this.transaccion_pago.monto === null || this.transaccion_pago.monto === undefined || montoNum <= 0) {
              this.alertService.show("El monto debe ser mayor a cero", { duration: 3000, type: 'info' });
              return;
          }
          const saldoTotal = this.redondearMoneda(this.balance()?.saldo);
          if (montoNum > saldoTotal) {
              this.alertService.show(`El monto no puede superar el saldo pendiente total de Bs. ${saldoTotal.toFixed(2)}`, { duration: 4000, type: 'info' });
              return;
          }
          this.transaccion_pago.monto = montoNum;

          const userGlosa = (this.transaccion_pago.detalle || '').trim();
          this.transaccion_pago.transacciones = this.generarTransaccionesParaPago(userGlosa);
          if (this.transaccion_pago.transacciones.length > 0) {
              this.transaccion_pago.transaccion_id = this.transaccion_pago.transacciones[0].transaccion_id;
          }

          this.isProcessing = true;             
          this.botonGuardarDirectiva.deshabilitarFormBoton();
          this.procesarPago(); 
      } else {
          this.alertService.show("Debe llenar los campos requeridos", { duration: 3000, type: 'info' });
      }
  }   

  private aplicarSincronizacionPago(sync: { balance?: any; pagos?: any[] }): void {
      if (Array.isArray(sync.pagos)) {
          if (sync.balance) {
              this.balance.set(this.normalizarBalanceDetalles(sync.balance));
          }
          this.transaccion_pagos = sync.pagos as MovimientoModel[];
          this.dataSourceMovimientos = new MatTableDataSource<MovimientoModel>(this.transaccion_pagos);
          this.dataSourceMovimientos.paginator = this.paginator;
          this.transaccion_pago = new MovimientoModel();
          this.selectedTransacciones = [];
          this.cdr.detectChanges();
          return;
      }
      if (sync.balance) {
          this.balance.set(this.normalizarBalanceDetalles(sync.balance));
          this.transaccion_pago = new MovimientoModel();
          this.selectedTransacciones = [];
          this.cdr.detectChanges();
          return;
      }
      this.cargarDatos();
  }

  cargarDatos() {
      forkJoin({       
        transaccion_pago: this.transaccionPagoService.pagos(this.reserva.id),                          
      }).subscribe({
        next: (res) => {                                      
            if (res.transaccion_pago?.dato) {
                const data_pagos = JSON.parse(res.transaccion_pago.dato);        
                if (data_pagos?.balance) {
                    this.balance.set(this.normalizarBalanceDetalles(data_pagos.balance)); //Establecer valor por medio de signal
                }
                this.transaccion_pagos = (data_pagos?.pagos || []) as MovimientoModel[];       
                this.dataSourceMovimientos = new MatTableDataSource<MovimientoModel>(this.transaccion_pagos);
                this.dataSourceMovimientos.paginator = this.paginator;                        
                this.selectedTransacciones = [];
                this.cdr.detectChanges();
            }
        }
      });
  } 

  procesarPago(){   
    this.transaccion_pago.reserva_id=this.reserva.id;
    this.transaccion_pago.cliente_id=this.reserva.cliente_id;

    this.transaccionPagoService.crear(this.transaccion_pago).subscribe({
      next:(res)=>{
        if(res.correcto){
          const data = JSON.parse(res.dato);        
          this.balance.set(this.normalizarBalanceDetalles(data.balance)); 
          this.transaccion_pagos = data.pagos as MovimientoModel[];                     
          
          this.dataSourceMovimientos = new MatTableDataSource<MovimientoModel>(this.transaccion_pagos);
          this.dataSourceMovimientos.paginator = this.paginator; 
          this.transaccion_pago=new MovimientoModel();//Limpiar datos de transaccion pago
          this.selectedTransacciones = [];
          
          const fechaIni = moment(this.reserva.fecha_ini).startOf('day').hour(14).minute(0).second(0);
          const fechaFin = moment(this.reserva.fecha_fin).startOf('day').hour(11).minute(0).second(0);
          this.reserva.fecha_ini = moment(fechaIni).format("YYYY-MM-DD HH:mm");
          this.reserva.fecha_fin = moment(fechaFin).format("YYYY-MM-DD HH:mm");          

          this.reserva.saldo=data.balance.saldo;          
          
          this.items.update({id:this.reserva.id,cliente:this.reserva.cliente,start:this.reserva.fecha_ini,end:this.reserva.fecha_fin,group:this.reserva.habitacion_id,className:this.reserva.color,saldo:this.reserva.saldo});
          
          //Actualizar los datos de saldo de las reservas relacionadas al grupo
          const lista = data.list_grupo;         
          if (Array.isArray(lista)) {               
            lista.forEach((item: any) => {
              this.items.update({
                id: item.id,
                saldo:item.saldo
              });
            });
          }
          
          this.comunicacionService.executeActionReserva.set(true); //Señal para indicar que hubo accion en reserva
          this.comunicacionService.loadPagoSignal.set({
            reserva_id: this.reserva.id,
            origen: 'pago-form',
            balance: data.balance,
            pagos: data.pagos,
            trigger: Date.now()
          });
          this.comunicacionService.loadBitacoraSignal.set({ reserva_id: this.reserva.id, trigger: Date.now() });
          
        } else {
          this.alertService.show(res.mensaje, { duration: 5000, type: 'info' });
        }
        this.isProcessing = false;             
        this.botonGuardarDirectiva.habilitarFormBoton();                       
      },
      error:(error)=>{
        this.isProcessing = false;
        this.botonGuardarDirectiva.habilitarFormBoton();
      }
    })
  }

  eliminarMovimiento(enterAnimationDuration: string, exitAnimationDuration: string,data:MovimientoModel){
    const transaccion_pago_id=data.id;   

    const dialogRef =this.dialog.open(ConfirmarEliminarComponent, {
      width: '250px',
      enterAnimationDuration,
      exitAnimationDuration,
      data:transaccion_pago_id
    });
    dialogRef.afterClosed().subscribe(result => {
      if(result){//eliminar
        const payloadEliminar = { ...data, vista_reserva_id: this.reserva?.id } as any;
        this.transaccionPagoService.eliminar(transaccion_pago_id, payloadEliminar).subscribe({
          next:(res)=>{
            if(res.correcto){             
                const data = JSON.parse(res.dato);        
                this.balance.set(this.normalizarBalanceDetalles(data.balance)); 
                this.transaccion_pagos = data.pagos as MovimientoModel[];                     
                
                this.dataSourceMovimientos = new MatTableDataSource<MovimientoModel>(this.transaccion_pagos);
                this.dataSourceMovimientos.paginator = this.paginator; 
                this.transaccion_pago = new MovimientoModel();//Limpiar datos de transaccion pago
                this.selectedTransacciones = [];
                
                const fechaIni = moment(this.reserva.fecha_ini).startOf('day').hour(14).minute(0).second(0);
                const fechaFin = moment(this.reserva.fecha_fin).startOf('day').hour(11).minute(0).second(0);
                this.reserva.fecha_ini = moment(fechaIni).format("YYYY-MM-DD HH:mm");
                this.reserva.fecha_fin = moment(fechaFin).format("YYYY-MM-DD HH:mm"); 
                         
                this.reserva.saldo=data.balance.saldo;                
                this.items.update({id:this.reserva.id,cliente:this.reserva.cliente,start:this.reserva.fecha_ini,end:this.reserva.fecha_fin,group:this.reserva.habitacion_id,className:this.reserva.color,saldo:this.reserva.saldo});
                const lista = data.list_grupo;
                if (Array.isArray(lista)) {
                  lista.forEach((item: any) => {
                    this.items.update({
                      id: item.id,
                      saldo: item.saldo
                    });
                  });
                }
                this.comunicacionService.executeActionReserva.set(true); //Señal para indicar que hubo accion en reserva
                this.comunicacionService.loadPagoSignal.set({
                  reserva_id: this.reserva.id,
                  origen: 'pago-form',
                  balance: data.balance,
                  pagos: data.pagos,
                  trigger: Date.now()
                });
                this.comunicacionService.loadBitacoraSignal.set({ reserva_id: this.reserva.id, trigger: Date.now() });

            } else {
                this.alertService.show(res.mensaje, { duration: 5000, type: 'info' });
            }  
              
            this.botonGuardarDirectiva.habilitarFormBoton(); 
          },
          error:(error)=>{
            this.botonGuardarDirectiva.habilitarFormBoton();
            console.error(error);
          }
        })
      }
    });
  }


  mostrarVisorPdf(pdf_base64:string) {       
    if (this.reserva) {
      const nro = this.reserva.correlativo || this.reserva.id || '';
      const titulo = nro ? `Comprobante de Reserva #${nro}` : 'Comprobante de Reserva';
      if (!pdf_base64) {
        this.isLoadingPdf = true;          
        this.documentoService.obtenerVoucherCargo(this.reserva.id).subscribe({
          next: (res) => {
            this.isLoadingPdf = false;
            this.cargarVisorPdf(res, titulo);
          },
          error: (err) => {
            this.isLoadingPdf = false;
          }
        });
      } else {           
         this.cargarVisorPdf(pdf_base64, titulo);
      }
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

}
