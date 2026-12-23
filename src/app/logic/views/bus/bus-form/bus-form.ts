// MODELS
import { BusModel } from '../../../models/bus.model';

// SERVICES
import { BusService } from '../../../services/bus.service';
import { AlertService } from '../../../../base/services/local/alert.service';

// ANGULAR MATERIAL
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

// DIRECTIVAS
import { PreventEnterSubmitDirective } from '../../../../base/shared/directives/prevent-enter-submit.directive';
import { AnimarPerderFocoDirective } from '../../../../base/shared/directives/animar-perder-foco.directive';
import { BotonGuardarDirective } from '../../../../base/shared/directives/boton-guardar.directive';

// VARIOS
import { Component, Inject, ViewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-bus-form',
  standalone: true,
  imports: [
    MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatInputModule, FormsModule, MatDividerModule,
    MatProgressSpinnerModule, MatIconModule,
    CdkDrag, CdkDragHandle, PreventEnterSubmitDirective,
    AnimarPerderFocoDirective, BotonGuardarDirective
  ],
  templateUrl: './bus-form.html',
  styleUrls: ['./bus-form.scss']
})
export class BusFormComponent {
    @ViewChild(BotonGuardarDirective) botonGuardarDirectiva!: BotonGuardarDirective;
    bus: BusModel;
    buses: any;

    constructor(
        public dialogRef: MatDialogRef<BusFormComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private busService: BusService,
        private alertService: AlertService
    ) {
        this.bus = data.bus;
        this.buses = data.buses;
        this.dialogRef.backdropClick().subscribe(() => {});
    }

    submit(f: NgForm) {
        if (f.valid) {
            this.botonGuardarDirectiva.deshabilitarFormBoton();
            if (this.bus.id > 0) {
                this.modificar();
            } else {
                this.crear();
            }
        } else {
            this.alertService.show("Debe llenar los campos", { duration: 3000, type: 'info' });
        }
    }

    crear() {
        this.busService.crear(this.bus).subscribe({
            next: (res) => {
                if (res.correcto) {
                    const data = JSON.parse(res.dato);
                    this.buses.set(data.buses);
                    this.dialogRef.close();
                } else {
                    this.alertService.show(res.mensaje, { duration: 10000, type: 'info' });
                    this.botonGuardarDirectiva.habilitarFormBoton();
                }
            },
            error: () => {
                this.botonGuardarDirectiva.habilitarFormBoton();
            }
        });
    }

    modificar() {
        this.busService.modificar(this.bus).subscribe({
            next: (res) => {
                if (res.correcto) {
                    const data = JSON.parse(res.dato);
                    this.buses.set(data.buses);
                    this.dialogRef.close();
                } else {
                    this.alertService.show(res.mensaje, { duration: 10000, type: 'info' });
                    this.botonGuardarDirectiva.habilitarFormBoton();
                }
            },
            error: () => {
                this.botonGuardarDirectiva.habilitarFormBoton();
            }
        });
    }
}
