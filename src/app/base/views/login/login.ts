import { AfterViewInit, Component, ElementRef, inject, OnDestroy, signal, ViewChild } from '@angular/core';
import { AutofillMonitor } from '@angular/cdk/text-field';

import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { RespuestaRequest } from '../../models/local/respuesta.request.model';
import { LoginModel } from '../../models/local/login.model';
import { SessionModel } from '../../models/local/session.model';
import { RolModel } from '../../models/rol.model';
import { SeleccionRolComponent } from './seleccion-rol/seleccion-rol';
import { TokenModel } from '../../models/local/token.model';

//ANGULAR MATERIAL
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

//SERVICES
import { AuthService } from '../../services/auth.service';
import { AppService } from '../../services/local/app.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [MatCardModule, MatFormFieldModule, MatInputModule, MatIconModule,
    MatDividerModule, MatButtonModule, FormsModule,
    MatDialogModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent implements AfterViewInit, OnDestroy {
  @ViewChild('txtUsuario', { read: ElementRef }) txtUsuarioRef?: ElementRef<HTMLInputElement>;
  @ViewChild('txtPassword', { read: ElementRef }) txtPasswordRef?: ElementRef<HTMLInputElement>;

  usuario: string = '';
  password: string = '';
  mensaje: string = "";
  readonly dialog = inject(MatDialog);
  protected appService = inject(AppService);
  private readonly autofillMonitor = inject(AutofillMonitor);

  // para mostrar u ocultar el ojito
  hide = signal(true);
  autenticando = signal(false);

  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  constructor(protected authService: AuthService, protected router: Router) {
     if (authService.isAuth()) this.router.navigate([this.appService.getRutaInicio()]);    
  }

  ngAfterViewInit(): void {
    if (this.txtUsuarioRef?.nativeElement) {
      this.autofillMonitor.monitor(this.txtUsuarioRef.nativeElement).subscribe(() => this.syncAutofill());
    }
    if (this.txtPasswordRef?.nativeElement) {
      this.autofillMonitor.monitor(this.txtPasswordRef.nativeElement).subscribe(() => this.syncAutofill());
    }
    // Sincronización diferida para gestores de contraseñas en WKWebView (Brave iOS) que inyectan valores al cargar
    setTimeout(() => this.syncAutofill(), 300);
  }

  ngOnDestroy(): void {
    if (this.txtUsuarioRef?.nativeElement) {
      this.autofillMonitor.stopMonitoring(this.txtUsuarioRef.nativeElement);
    }
    if (this.txtPasswordRef?.nativeElement) {
      this.autofillMonitor.stopMonitoring(this.txtPasswordRef.nativeElement);
    }
  }

  syncAutofill(): void {
    const domUsuario = this.txtUsuarioRef?.nativeElement?.value ?? '';
    const domPassword = this.txtPasswordRef?.nativeElement?.value ?? '';
    if (domUsuario && domUsuario !== this.usuario) {
      this.usuario = domUsuario;
    }
    if (domPassword && domPassword !== this.password) {
      this.password = domPassword;
    }
  }

  login(f?: NgForm) {
    if (this.autenticando()) {
      return;
    }

    this.syncAutofill();
    const usuarioLimpio = (this.usuario || this.txtUsuarioRef?.nativeElement?.value || '').trim();
    const passwordValor = this.password || this.txtPasswordRef?.nativeElement?.value || '';
    this.usuario = usuarioLimpio;
    this.password = passwordValor;

    if (!usuarioLimpio || !passwordValor) {
      this.mensaje = "Ingrese su usuario y contraseña";
      return;
    }

    this.mensaje = "";
    this.autenticando.set(true);

    this.authService.login(usuarioLimpio, passwordValor).pipe(
      finalize(() => this.autenticando.set(false))
    ).subscribe({
      next: (res) => {
        if (!res || res.codigo === undefined || res.codigo === null) {
          this.mensaje = "Respuesta inesperada del servidor. Intente nuevamente.";
          return;
        }
        if (res.codigo == 0) {
          this.mensaje = "El usuario no cuenta con rol en el sistema";
          return;
        }
        if (res.codigo == 1) {
          // ingresa al sistema y carga el rol actual al layout header
          let rol: RolModel = res.dato.roles[0];
          this.guadarDatosSession(res, rol);
          this.router.navigate([this.appService.getRutaInicio()]);
          return;
        }
        if (res.codigo >= 2) {
          this.mostrarSeleccioneRolModal(res);
          return;
        }
      },
      error: (error) => {
        if (error?.status === 401) {
          this.mensaje = "Credenciales incorrectas";
          return;
        }
        if (error?.status === 0) {
          this.mensaje = "No se pudo conectar con el servidor. Verifique su conexión o desactive los Escudos de Brave para este sitio.";
          return;
        }
        this.mensaje = error?.error?.message || "Error al iniciar sesión. Intente nuevamente.";
      }
    });
  }

  guadarDatosSession(res: RespuestaRequest<LoginModel>, rol: RolModel) {
    let login = res.dato;
    let datosSession = new SessionModel();
    datosSession.USUARIO_ID = login.usuario?.id ?? 0;
    datosSession.USUARIO_NOMBRE = login.persona?.nombre ?? "";
    datosSession.USUARIO_PRIMER_APELLIDO = login.persona?.primer_apellido ?? "";
    datosSession.USUARIO_SEGUNDO_APELLIDO = login.persona?.segundo_apellido ?? "";
    datosSession.AGENCIA_ID = login.agencia == null ? 0 : login.agencia.id!;
    datosSession.AGENCIA_NOMBRE = login.agencia == null ? "" : login.agencia.nombre; 
    let agencia_nombre=login.agencia == null ? "" : login.agencia.nombre;     
    this.appService.updateAgenciaNombre(agencia_nombre); //Se hizo modificaciones para multiple sesion         
    datosSession.REGIONAL_ID = login.regional == null ? 0 : login.regional.id!;
    datosSession.REGIONAL_NOMBRE = login.regional == null ? "" : login.regional.nombre;

    datosSession.SESSION_LIFETIME = res.dato.session_life_time || 7200;

    datosSession.ROL_ID = rol == null ? 0 : rol.id!;
    datosSession.ROL_NOMBRE = rol == null ? "" : rol.nombre;

    const configuraciones = Array.isArray(login.configuraciones) ? login.configuraciones : [];
    datosSession.Configuraciones.MOSTRAR_MENU_VERTICAL = configuraciones.find(a => a.nombre === "mostrar_menu_vertical")?.valor?.toUpperCase() === "SI";
    datosSession.Configuraciones.MOSTRAR_MENU_HORIZONTAL = configuraciones.find(a => a.nombre === "mostrar_menu_horizontal")?.valor?.toUpperCase() === "SI";

    this.appService.setSession(datosSession);
    
    let token=new TokenModel();
    token.access_token=login.access_token;
    token.expires_in=login.expires_in;
    this.appService.setToken(token);
    this.authService.triggerAuthChange(true);
  }

  //---------------------------------------------------
  mostrarSeleccioneRolModal(res: RespuestaRequest<LoginModel>) {
    let roles: RolModel[] = res.dato.roles;
    let persona = res.dato.persona;
    const dialogRef = this.dialog.open(SeleccionRolComponent,
      {
        data: { roles: roles, nombreUsuario: persona?.nombre ?? '' },
        width: "98vw",
        maxWidth: "600px",
        disableClose: true
      });

     dialogRef.afterClosed().subscribe(result => {
      if (result) {
        let rol: RolModel = result.rol;
        this.guadarDatosSession(res, rol);
        this.router.navigate([this.appService.getRutaInicio()]);
      }
      else {
        this.authService.logout().subscribe({ error: () => {} });
        this.appService.clear();
        this.router.navigate(['/login']);
      }

    });
  }
  
}

