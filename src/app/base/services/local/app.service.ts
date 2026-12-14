import { Injectable, signal, WritableSignal } from '@angular/core';
import { SessionModel } from '../../models/local/session.model';
import { TokenModel } from '../../models/local/token.model';
import { JwtDecoderService } from '../../utils/jwt-decoder.service';

@Injectable({
  providedIn: 'root'
})

export class AppService {
  private readonly STORAGE_KEY = 'agencia_nombre_persistente';
  mostrarSideNav:boolean=true;
  tamPantalla:string="xs";

  session!:SessionModel;
  token!:TokenModel;  
    
  constructor(private jwtDecoderService:JwtDecoderService) {
    this.getSession();
    this.getToken();
    if(!this.session || typeof this.session !== 'object'){ //evita errores de valores nulos o corruptos cuando aun no se ha iniciado sesion o Brave bloquea storage.
      this.session=new SessionModel();
    }
    if(!this.session.Configuraciones){
      this.session.Configuraciones={MOSTRAR_MENU_VERTICAL:false, MOSTRAR_MENU_HORIZONTAL:false};
    }
    if(!this.token || typeof this.token !== 'object'){
      this.token=new TokenModel();
    }    
  }

  private safeLocalGet(key: string): string | null {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  private safeLocalSet(key: string, value: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch {
      // Ignorar si el navegador (ej. Brave iOS con Escudos estrictos / modo privado) bloquea localStorage
    }
  }

  private safeSessionGet(key: string): string | null {
    try {
      return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  private safeSessionSet(key: string, value: string): void {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(key, value);
      }
    } catch {
      // Respaldo en memoria activa (this.session / this.token) cuando sessionStorage está restringido
    }
  }

  private safeSessionClear(): void {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.clear();
      }
    } catch {
      // Ignorar si sessionStorage está restringido
    }
  }

  //BEGIN:Signal para almacenar el nombre de la agencia
  public agenciaNombre: WritableSignal<string> = signal(
        this.safeLocalGet(this.STORAGE_KEY) || ''
  );

  public updateAgenciaNombre(nombre: string): void { 
      this.agenciaNombre.set(nombre);  
      this.safeLocalSet(this.STORAGE_KEY, nombre);                              
  } //END:Signal para almacenar el nombre de la agencia

  public setSession(session:SessionModel){
     this.session=session;
     this.safeSessionSet("session",JSON.stringify(this.session));
  }

  getSession(){
     try {
       const raw = this.safeSessionGet("session");
       this.session = raw ? JSON.parse(raw) : null;
     } catch {
       this.session = null as any;
     }               
  }

  setToken(token:TokenModel){   
    if(token && token.access_token){    
      let payload_json=this.jwtDecoderService.decodeToken(token.access_token);
      token.iat=payload_json?.iat ?? 0;
      token.exp=payload_json?.exp ?? 0;
    }
    this.token=token;
    this.safeSessionSet("token",JSON.stringify(this.token));    
  }

  getToken(){       
     try {
       const raw = this.safeSessionGet("token");
       this.token = raw ? JSON.parse(raw) : null;
     } catch {
       this.token = null as any;
     }    
  }
  
  clear(){
    this.safeSessionClear();   
    this.token=new TokenModel();
    this.session=new SessionModel();
  }

  isFreelancer(): boolean {
    return this.session?.ROL_NOMBRE?.trim().toUpperCase() === 'FREELANCER';
  }

  getRutaInicio(): string {
    return this.isFreelancer() ? '/reserva_externa' : '/timeline';
  }

}
