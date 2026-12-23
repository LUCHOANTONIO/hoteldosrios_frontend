import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { BusModel } from "../models/bus.model";
import { RespuestaRequest } from "../../base/models/local/respuesta.request.model";

@Injectable({
    providedIn: 'root'
})
export class BusService {
    // URL BACKEND
    private URL_API_BASE = environment.URL_API_BASE + "/buses";

    constructor(private http: HttpClient) {}

    listar(): Observable<BusModel[]> {
        return this.http.get<BusModel[]>(this.URL_API_BASE);
    }

    disponibilidad(fecha: string, excluir_reserva_id?: number | null): Observable<BusModel[]> {
        let params = new HttpParams().set('fecha', fecha);
        if (excluir_reserva_id && Number(excluir_reserva_id) > 0) {
            params = params.set('excluir_reserva_id', String(excluir_reserva_id));
        }
        return this.http.get<BusModel[]>(`${this.URL_API_BASE}/disponibilidad`, { params });
    }

    crear(bus: BusModel): Observable<RespuestaRequest<any>> {
        return this.http.post<RespuestaRequest<any>>(this.URL_API_BASE, bus);
    }

    modificar(bus: BusModel): Observable<RespuestaRequest<any>> {
        return this.http.put<RespuestaRequest<any>>(`${this.URL_API_BASE}/${bus.id}`, bus);
    }

    eliminar(id: number): Observable<RespuestaRequest<any>> {
        return this.http.delete<RespuestaRequest<any>>(`${this.URL_API_BASE}/${id}`);
    }
}
