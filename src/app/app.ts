import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
// import { Home } from './features/home/home';
import { AuthService } from './auth/services/auth-service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  constructor(private authService: AuthService,
    private router: Router
  ) {
  }
  protected readonly title = signal('emp-management-ui');
  ngOnInit(): void {
    this.authService.initializeAuth().subscribe({
      next: isAuthenticated => {
        console.log('Auth initialized:', isAuthenticated);
      }
    });
  }
};

