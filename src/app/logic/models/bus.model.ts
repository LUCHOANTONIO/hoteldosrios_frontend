export class BusModel {
    id: number;
    descripcion: string = "";
    cantidad: number;
    ocupados?: number;
    disponibles?: number;
    disponibles_edicion?: number;
}
