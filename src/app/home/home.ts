import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { User } from '../models/user.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  user = signal<User | null>(null);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  token = signal<string | null>(null);

  ngOnInit(): void {
    this.token.set(this.authService.getToken());
    this.loadUser();
  }

  loadUser(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.authService.getMe().subscribe({
      next: (user) => {
        this.user.set(user);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('No se pudo cargar la información del usuario.');
      }
    });
  }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        // Aunque falle la llamada al servidor, limpiamos la sesión local
        // para no dejar al usuario "atrapado" con un token inválido.
        this.authService.clearSession();
        this.router.navigate(['/login']);
      }
    });
  }
}
