// MODELS
import { BusModel } from '../../models/bus.model';

// SERVICES
import { BusService } from '../../services/bus.service';
import { AlertService } from '../../../base/services/local/alert.service';

// MATERIAL DESIGN
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorIntl, MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';

// COMPONENT
import { BusFormComponent } from './bus-form/bus-form';
import { ConfirmarEliminarComponent } from '../../../base/shared/views/confirmar-eliminar/confirmar-eliminar';

// VARIOS
import { AfterViewInit, Component, ViewChild, effect, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { SpanishPaginatorIntl } from '../../../base/utils/spanish-paginator-intl';

@Component({
  selector: 'app-bus',
  standalone: true,
  imports: [
    MatTableModule, MatIconModule, MatPaginatorModule, MatButtonModule,
    MatDialogModule, MatDividerModule, MatFormFieldModule, MatInputModule, MatCardModule
  ],
  templateUrl: './bus.html',
  styleUrl: './bus.scss',
  providers: [{ provide: MatPaginatorIntl, useClass: SpanishPaginatorIntl }],
})
export class BusComponent implements AfterViewInit {
    buses = signal<BusModel[]>([]);
    bus: BusModel = new BusModel();
    buttonEnabled = false;

    displayedColumns: string[] = ['actions', 'descripcion', 'cantidad'];
    dataSource: MatTableDataSource<BusModel>;

    @ViewChild(MatPaginator) paginator: MatPaginator;

    constructor(private busService: BusService, private alertService: AlertService) {
        this.cargarDatos();

        effect(() => {
            this.dataSource = new MatTableDataSource<BusModel>(this.buses());
            this.dataSource.paginator = this.paginator;
        });
    }

    ngAfterViewInit() {}

    cargarDatos() {
        forkJoin({
            buses: this.busService.listar()
        }).subscribe({
            next: (res) => {
                this.buses.set(res.buses);
                this.buttonEnabled = true;
            },
            error: (error) => {
                console.error(error);
            }
        });
    }

    mostrarBus() {
        this.busService.listar().subscribe({
            next: (res) => {
                this.buses.set(res);
            },
            error: (error) => {
                console.error(error);
            }
        });
    }

    readonly dialog = inject(MatDialog);

    mostrarEditar(a: BusModel) {
        this.bus = { ...a };
        this.dialog.open(BusFormComponent, {
            data: { bus: this.bus, buses: this.buses },
            width: "98vw",
            maxWidth: "600px",
            disableClose: true
        }).afterClosed().subscribe(() => {
            this.cambiarfondoFila("");
        });
        this.cambiarfondoFila("azure");
    }

    mostrarFormularioNuevo() {
        this.bus = new BusModel();
        this.dialog.open(BusFormComponent, {
            data: { bus: this.bus, buses: this.buses },
            width: "98vw",
            maxWidth: "600px",
            disableClose: true
        });
    }

    mostrarConfirmarEliminar(enterAnimationDuration: string, exitAnimationDuration: string, a: BusModel) {
        this.bus = a;

        const dialogRef = this.dialog.open(ConfirmarEliminarComponent, {
            width: '250px',
            enterAnimationDuration,
            exitAnimationDuration,
            data: this.bus.id
        });

        this.cambiarfondoFila("MistyRose");

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.busService.eliminar(this.bus.id).subscribe({
                    next: (res) => {
                        if (res.correcto) {
                            const data = JSON.parse(res.dato);
                            this.buses.set(data.buses);
                        } else {
                            this.alertService.show(res.mensaje, { duration: 5000, type: 'info' });
                        }
                    },
                    error: (error) => {
                        console.error(error);
                    }
                });
            } else {
                this.cambiarfondoFila("");
            }
        });
    }

    busqueda(textoBusqueda: string) {
        this.dataSource.filter = textoBusqueda.trim().toLowerCase();
    }

    private cambiarfondoFila(color: string) {
        document.querySelectorAll<HTMLElement>("#fila" + this.bus.id + " td").forEach(celda => {
            celda.style.backgroundColor = color;
        });
    }
}
