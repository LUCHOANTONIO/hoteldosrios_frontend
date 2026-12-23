export class ReporteTransporteModel {
  reserva_id: number = 0;
  nro_reserva: number = 0;
  correlativo: number = 0;
  fecha: string = '';
  fecha_estadia: string = '';
  fecha_ini_fmt: string = '';
  fecha_fin_fmt: string = '';
  bus_id: number = 0;
  bus_descripcion: string = '';
  bus_capacidad: number = 0;
  bus_disponible: number = 0;
  tipo_servicio: string = '';
  tipo_key: string = '';
  habitacion: string = '';
  is_grupal: boolean = false;
  grupo_nombre: string = '';
  cliente: string = '';
  nro_documento: string = '';
  telefono: string = '';
  cantidad_adulto: number = 0;
  cantidad_ninio: number = 0;
  cantidad_personas: number = 0;
  estado: string = '';
}

export interface ReporteTransporteBusRow {
  row_key: string;
  fecha_key: string;
  fecha: string;
  bus_id: number;
  bus_descripcion: string;
  cantidad_reservas: number;
  cantidad_adulto: number;
  cantidad_ninio: number;
  cantidad_ocupados: number;
  capacidad: number;
  disponible: number;
  porcentaje_ocupacion: number;
  estado_cupo: string;
  pasajeros: ReporteTransporteModel[];
}

export interface ReporteTransporteResumen {
  total_buses: number;
  total_reservas: number;
  total_adultos: number;
  total_ninios: number;
  total_personas: number;
  total_capacidad: number;
  total_disponible: number;
  porcentaje_ocupacion: number;
}

export interface ReporteTransporteResponse {
  buses: ReporteTransporteBusRow[];
  reservas: ReporteTransporteModel[];
  resumen: ReporteTransporteResumen;
  fecha_ini: string;
  fecha_fin: string;
}
