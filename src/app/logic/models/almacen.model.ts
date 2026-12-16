export interface InvUnidadMedidaModel {
  unidad_medida_id: number;
  descripcion: string;
}

export interface InvCategoriaModel {
  id?: number;
  descripcion: string;
}

export interface InvProductoModel {
  id?: number;
  categoria_id: number;
  categoria_nombre?: string;
  unidad_medida_id?: number;
  unidad_medida: string;
  sku: string;
  nombre: string;
  stock_minimo: number;
  costo_referencial: number;
  stock_actual?: number;
  valor_total?: number;
  alerta_stock?: boolean;
}

export interface InvProveedorModel {
  id?: number;
  descripcion: string;
  representante?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
}

export type EstadoPedidoType = 'PENDIENTE' | 'RECIBIDO' | 'ANULADO';

export interface InvEstadoPedidoModel {
  id: number;
  descripcion: string;
}

export interface InvDetallePedidoModel {
  id?: number;
  pedido_id?: number;
  producto_id: number;
  producto_sku?: string;
  producto_nombre?: string;
  unidad_medida?: string;
  cantidad: number;
  pu_referencial: number;
  subtotal?: number;
  detalle?: string;
}

export interface InvPedidoModel {
  id?: number;
  nro_pedido?: number;
  nro_documento?: string;
  proveedor_id: number;
  proveedor_nombre?: string;
  proveedor_telefono?: string;
  proveedor_representante?: string;
  proveedor_email?: string;
  proveedor_direccion?: string;
  agencia_id?: number;
  fecha: string;
  estado_pedido_id?: number;
  estado_descripcion?: string;
  estado?: EstadoPedidoType;
  detalle?: string;
  total_estimado?: number;
  total_items?: number;
  compra_id?: number | null;
  compra_nro_documento?: string | null;
  detalles: InvDetallePedidoModel[];
}

export interface InvDetalleCompraModel {
  id?: number;
  compra_id?: number;
  producto_id: number;
  producto_sku?: string;
  producto_nombre?: string;
  unidad_medida?: string;
  cantidad: number;
  costo_unitario: number;
  subtotal?: number;
  fecha_vencimiento?: string | null;
}

export interface InvCompraModel {
  id?: number;
  nro_compra?: number;
  nro_documento?: string;
  pedido_id?: number | null;
  pedido_nro_documento?: string | null;
  proveedor_id?: number;
  proveedor_nombre: string;
  proveedor_telefono?: string;
  proveedor_representante?: string;
  forma_pago_id?: number | null;
  forma_pago_nombre?: string;
  fecha: string;
  observacion?: string;
  total?: number;
  total_items?: number;
  detalles: InvDetalleCompraModel[];
}

export interface InvConsolidadoItemModel {
  producto_id: number;
  sku: string;
  nombre: string;
  categoria_id: number;
  categoria_nombre: string;
  unidad_medida: string;
  stock_actual: number;
  stock_minimo: number;
  alerta_stock_minimo: boolean;
  ultimo_costo: number;
  valor_total: number;
}

export interface InvConsolidadoResponse {
  resumen: {
    total_productos: number;
    productos_alerta_stock: number;
    valorizacion_total: number;
  };
  items: InvConsolidadoItemModel[];
}

export interface InvKardexRowModel {
  id: number;
  producto_id: number;
  codigo: string;
  categoria: string;
  producto: string;
  nro_compra?: string;
  detalle: string;
  costo_unitario: number;
  cantidad_entrada: number;
  cantidad_salida: number;
  saldo_cantidad: number;
  valor_entrada: number;
  valor_salida: number;
  saldo_valorizado: number;
  fecha?: string;
  fecha_vencimiento?: string | null;
}
