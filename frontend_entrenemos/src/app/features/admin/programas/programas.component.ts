import { Component, OnInit, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { EntrenamientoService } from "../../../core/services/entrenamiento.service";
import { EjercicioService } from "../../../core/services/ejercicio.service";
import { Entrenamiento } from "../../../shared/models/entrenamiento.model";
import { Ejercicio } from "../../../shared/models/ejercicio.model";

@Component({
  selector: "app-programas",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./programas.component.html",
  styleUrl: "./programas.component.css",
})
export class ProgramasComponent implements OnInit {
  private entrenamientoService = inject(EntrenamientoService);
  private ejercicioService = inject(EjercicioService);

  entrenamientos: Entrenamiento[] = [];
  ejercicios: Ejercicio[] = [];
  cargando = false;
  error: string | null = null;

  // Formulario
  mostrarFormulario = false;
  editando = false;
  entrenamientoForm: Entrenamiento = {
    nombre: "",
    descripcion: "",
    fechaInicio: "",
    fechaFin: "",
    ejerciciosIds: [],
  };
  ejerciciosSeleccionados: number[] = [];

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargando = true;
    this.error = null;

    // Cargar entrenamientos y ejercicios en paralelo
    this.entrenamientoService.listar().subscribe({
      next: (entrenamientos) => {
        this.entrenamientos = entrenamientos;
        this.cargando = false;
      },
      error: (err) => {
        console.error("Error cargando entrenamientos:", err);
        this.error = "Error al cargar los entrenamientos";
        this.cargando = false;
      },
    });

    this.ejercicioService.listar().subscribe({
      next: (ejercicios) => {
        this.ejercicios = ejercicios;
      },
      error: (err) => {
        console.error("Error cargando ejercicios:", err);
      },
    });
  }

  abrirFormulario(entrenamiento?: Entrenamiento): void {
    if (entrenamiento) {
      this.editando = true;
      this.entrenamientoForm = { ...entrenamiento };
      this.ejerciciosSeleccionados = entrenamiento.ejerciciosIds
        ? [...entrenamiento.ejerciciosIds]
        : [];
    } else {
      this.editando = false;
      this.entrenamientoForm = {
        nombre: "",
        descripcion: "",
        fechaInicio: "",
        fechaFin: "",
        ejerciciosIds: [],
      };
      this.ejerciciosSeleccionados = [];
    }
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.editando = false;
    this.entrenamientoForm = {
      nombre: "",
      descripcion: "",
      fechaInicio: "",
      fechaFin: "",
      ejerciciosIds: [],
    };
    this.ejerciciosSeleccionados = [];
  }

  toggleEjercicio(ejercicioId: number): void {
    const index = this.ejerciciosSeleccionados.indexOf(ejercicioId);
    if (index > -1) {
      this.ejerciciosSeleccionados.splice(index, 1);
    } else {
      this.ejerciciosSeleccionados.push(ejercicioId);
    }
  }

  estaSeleccionado(ejercicioId: number): boolean {
    return this.ejerciciosSeleccionados.includes(ejercicioId);
  }

  guardar(): void {
    if (!this.entrenamientoForm.nombre) {
      alert("El nombre es obligatorio");
      return;
    }

    this.cargando = true;
    this.error = null;

    const entrenamientoParaGuardar: Entrenamiento = {
      ...this.entrenamientoForm,
      ejerciciosIds: this.ejerciciosSeleccionados,
    };

    if (this.editando && this.entrenamientoForm.id) {
      // Actualizar
      this.entrenamientoService
        .actualizar(this.entrenamientoForm.id, entrenamientoParaGuardar)
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cerrarFormulario();
            alert("Entrenamiento actualizado con éxito");
          },
          error: (err) => {
            console.error("Error actualizando:", err);
            this.error = "Error al actualizar el entrenamiento";
            this.cargando = false;
          },
        });
    } else {
      // Crear
      this.entrenamientoService.crear(entrenamientoParaGuardar).subscribe({
        next: () => {
          this.cargarDatos();
          this.cerrarFormulario();
          alert("Entrenamiento creado con éxito");
        },
        error: (err) => {
          console.error("Error creando:", err);
          this.error = "Error al crear el entrenamiento";
          this.cargando = false;
        },
      });
    }
  }

  eliminar(id: number): void {
    if (!confirm("¿Estás seguro de que quieres eliminar este entrenamiento?")) {
      return;
    }

    this.entrenamientoService.eliminar(id).subscribe({
      next: () => {
        this.cargarDatos();
        alert("Entrenamiento eliminado con éxito");
      },
      error: (err) => {
        console.error("Error eliminando:", err);
        alert("Error al eliminar el entrenamiento");
      },
    });
  }

  formatearFecha(fecha?: string): string {
    if (!fecha) return "No especificada";
    try {
      const date = new Date(fecha);
      return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return fecha;
    }
  }
}
