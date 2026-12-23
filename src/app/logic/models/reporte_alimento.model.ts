export class ReporteAlimentoModel {
  reserva_id: number = 0;
  nro_reserva: number = 0;
  correlativo: number = 0;
  is_grupal: boolean = false;
  grupo_id: number | null = null;
  grupo_nombre: string = '';
  cantidad_habitaciones: number = 1;
  habitacion: string = '';
  nro_habitacion: string = '';
  tipo_servicio: string = '';
  tipo_key: string = '';
  cliente: string = '';
  nro_documento: string = '';
  telefono: string = '';
  fecha_ini: string = '';
  fecha_fin: string = '';
  fecha_ini_fmt: string = '';
  fecha_fin_fmt: string = '';
  fecha_estadia: string = '';
  estado: string = '';
  is_full_day: boolean = false;
  cantidad_adulto: number = 0;
  cantidad_ninio: number = 0;
  cantidad_personas: number = 0;
  total_alimentos: number = 0;
  total_almuerzos: number = 0;
}

export interface ReporteAlimentoResumen {
  total_reservas: number;
  total_habitaciones: number;
  total_adultos: number;
  total_ninios: number;
  total_personas: number;
  gran_total_alimentos?: number;
  gran_total_almuerzos?: number;
}

export interface ReporteAlimentoResponse {
  reservas: ReporteAlimentoModel[];
  resumen: ReporteAlimentoResumen;
  fecha_ini: string;
  fecha_fin: string;
}
