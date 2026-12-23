
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Auth } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  email: string = '';
  password: string = '';

  cargando: boolean = false;
  error: string = '';

  constructor(
    private authService: Auth,
    private router: Router
  ) {}

  iniciarSesion(): void {

    this.error = '';

    if (!this.email || !this.password) {
      this.error = 'Ingresa tu correo y contraseña.';
      return;
    }

    this.cargando = true;

    this.authService.iniciarSesion({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (respuesta) => {

        this.authService.guardarSesion(respuesta);

        this.cargando = false;

        switch (respuesta.usuario.id_rol) {

          case 1:
            this.router.navigate(['/admin']);
            break;

          case 2:
          case 3:
          case 4:
            this.router.navigate(['/']);
            break;

          default:
            this.authService.cerrarSesion();
            this.error = 'El usuario no tiene un rol válido.';
            break;
        }
      },

      error: (err: any) => {

        this.cargando = false;

        this.error = err.error?.mensaje ||
          'No se pudo iniciar sesión. Inténtalo nuevamente.';
      }
    });
  }
}

