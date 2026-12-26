import { Injectable, signal } from "@angular/core";

export interface PagoSyncPayload {
   reserva_id: number | null;
   origen?: 'reserva-form' | 'pago-form' | 'transaccion-form' | null;
   balance?: any;
   pagos?: any[];
   transacciones?: any[];
   trigger: number;
}

@Injectable({
    providedIn:'root'
})

export class ComunicacionService {   
   executeActionReserva = signal<boolean>(false);//Usado para verificar si actualiza o no en item       
   loadBitacoraSignal = signal<{ reserva_id: number | null; trigger: number }>({ reserva_id: null, trigger: 0 }); //Se uso trigger para hacer que cada envio sea un nuevo valor, porque signal no ejecuta cuando es el mismo valor mas de un vez
   loadPagoSignal = signal<PagoSyncPayload>({ reserva_id: null, origen: null, trigger: 0 }); //Sincroniza pagos y balance entre reserva-form y pago-form
}
