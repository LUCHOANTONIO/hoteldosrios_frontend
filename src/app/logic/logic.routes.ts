import { Routes } from '@angular/router';
import { authGuard } from '../base/guards/auth.guard';
import { HabitacionComponent } from './views/habitacion/habitacion';
import { DisponibilidadComponent } from './views/disponibilidad/disponibilidad';
import { TipoHabitacionComponent } from './views/tipo_habitacion/tipo_habitacion'
import { EstadoHabitacionComponent } from './views/estado_habitacion/estado_habitacion';
import { TimelineComponent } from './views/timeline/timeline'
import { ProductoComponent } from './views/producto/producto';
import { CajaComponent } from './views/caja/caja';
import { CuentaComponent } from './views/cuenta/cuenta';
import { FormaPagoComponent } from './views/forma_pago/forma_pago';
import { CategoriaComponent } from './views/categoria/categoria';
import { CanalReservaComponent } from './views/canal_reserva/canal_reserva';
import { BusComponent } from './views/bus/bus';
import { ReporteHuespedComponent } from './views/reporte/huesped/huesped';
import { ReporteProductoComponent } from './views/reporte/producto/producto';
import { ReporteIngresoComponent } from './views/reporte/ingreso/ingreso';
import { ReporteEgresoComponent } from './views/reporte/egreso/egreso';
import { ReporteCajaComponent } from './views/reporte/caja/caja';
import { DashboardComponent } from './views/dashboard/dashboard.component';
import { ReservaCheckOutComponent } from './views/reserva_checkout/reserva_checkout';
import { IngresoComponent } from './views/ingreso/ingreso';
import { EgresoComponent } from './views/egreso/egreso';
import { CuentaCobrarComponent } from './views/cuenta_cobrar/cuenta_cobrar';
import { ReporteIngresoMensualComponent } from './views/reporte/ingreso_mensual/ingreso_mensual';
import { ReporteIngresoHabitacionComponent } from './views/reporte/ingreso_habitacion/ingreso_habitacion';
import { ReporteIngresoFormaPagoComponent } from './views/reporte/ingreso_formapago/ingreso_formapago';
import { ReporteEgresoCuentaComponent } from './views/reporte/egreso_cuenta/egreso_cuenta';
import { InventarioComponent } from './views/inventario/inventario';
import { ReporteCuentasCobrarComponent } from './views/reporte/cuenta_cobrar/cuenta_cobrar';
import { CotizacionComponent } from './views/cotizacion/cotizacion';
import { TarifaComponent } from './views/tarifa/tarifa';
import { ReservaExternaComponent } from './views/reserva_externa/reserva_externa';
import { ReporteAlimentoComponent } from './views/reporte/alimento/alimento';
import { ReporteTransporteComponent } from './views/reporte/transporte/transporte';
import { ReporteReservaExternaComponent } from './views/reporte/reserva_externa/reserva_externa';
import { AlmacenProductosComponent } from './views/almacen/productos/almacen-productos';
import { AlmacenCategoriasComponent } from './views/almacen/categorias/almacen-categorias';
import { AlmacenPedidosComponent } from './views/almacen/pedidos/almacen-pedidos';
import { AlmacenComprasComponent } from './views/almacen/compras/almacen-compras';
import { AlmacenInventarioComponent } from './views/almacen/inventario/almacen-inventario';
import { AlmacenKardexComponent } from './views/almacen/kardex/almacen-kardex';

export const LOGIC_ROUTES: Routes = [
    { path: 'timeline', component: TimelineComponent, canActivate: [authGuard] },
    { path: 'habitaciones', component: HabitacionComponent, canActivate: [authGuard] },
    { path: 'disponibilidad', component: DisponibilidadComponent, canActivate: [authGuard] },
    { path: 'tipo_habitaciones', component: TipoHabitacionComponent, canActivate: [authGuard] },
    { path: 'estado_habitacion', component: EstadoHabitacionComponent, canActivate: [authGuard] },
    { path: 'productos', component: ProductoComponent, canActivate: [authGuard] },
    { path: 'cajas', component: CajaComponent, canActivate: [authGuard] },
    { path: 'cuentas', component: CuentaComponent, canActivate: [authGuard] },
    { path: 'forma_pagos', component: FormaPagoComponent, canActivate: [authGuard] },
    { path: 'categorias', component: CategoriaComponent, canActivate: [authGuard] },
    { path: 'canal_reservas', component: CanalReservaComponent, canActivate: [authGuard] },
    { path: 'buses', component: BusComponent, canActivate: [authGuard] },
    { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
    { path: 'checkout', component: ReservaCheckOutComponent, canActivate: [authGuard] },
    { path: 'ingresos', component: IngresoComponent, canActivate: [authGuard] },
    { path: 'egresos', component: EgresoComponent, canActivate: [authGuard] },
    { path: 'cuenta_cobrar', component: CuentaCobrarComponent, canActivate: [authGuard] },
    { path: 'reporte_huesped', component: ReporteHuespedComponent, canActivate: [authGuard] },
    { path: 'reporte_producto', component: ReporteProductoComponent, canActivate: [authGuard] },
    { path: 'reporte_ingreso', component: ReporteIngresoComponent, canActivate: [authGuard] },
    { path: 'reporte_egreso', component: ReporteEgresoComponent, canActivate: [authGuard] },
    { path: 'reporte_caja', component: ReporteCajaComponent, canActivate: [authGuard] },
    { path: 'reporte_ingreso_mensual', component: ReporteIngresoMensualComponent, canActivate: [authGuard] },
    { path: 'reporte_ingreso_habitacion', component: ReporteIngresoHabitacionComponent, canActivate: [authGuard] },
    { path: 'reporte_ingreso_formapago', component: ReporteIngresoFormaPagoComponent, canActivate: [authGuard] },
    { path: 'reporte_egreso_cuenta', component: ReporteEgresoCuentaComponent, canActivate: [authGuard] },
    { path: 'reporte_cuentas_cobrar', component: ReporteCuentasCobrarComponent, canActivate: [authGuard] },
    { path: 'reporte_alimentos', component: ReporteAlimentoComponent, canActivate: [authGuard] },
    { path: 'reporte_transporte', component: ReporteTransporteComponent, canActivate: [authGuard] },
    { path: 'reporte_reserva_externa', component: ReporteReservaExternaComponent, canActivate: [authGuard] },
    { path: 'inventarios', component: InventarioComponent, canActivate: [authGuard] },
    { path: 'cotizaciones', component: CotizacionComponent, canActivate: [authGuard] },
    { path: 'tarifas', component: TarifaComponent, canActivate: [authGuard] },
    { path: 'reserva_externa', component: ReservaExternaComponent, canActivate: [authGuard] },
    { path: 'almacen/productos', component: AlmacenProductosComponent, canActivate: [authGuard] },
    { path: 'almacen/categorias', component: AlmacenCategoriasComponent, canActivate: [authGuard] },
    { path: 'almacen/pedidos', component: AlmacenPedidosComponent, canActivate: [authGuard] },
    { path: 'almacen/compras', component: AlmacenComprasComponent, canActivate: [authGuard] },
    { path: 'almacen/inventario', component: AlmacenInventarioComponent, canActivate: [authGuard] },
    { path: 'almacen/kardex', component: AlmacenKardexComponent, canActivate: [authGuard] }
];

