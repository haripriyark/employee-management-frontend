import { Service, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router'
import { environment } from '../../../environments/environment';
import { catchError, Observable, tap, of, map } from 'rxjs';
import { LoginRequest, User } from '../models/user.model';
import { LoginResponse, LogoutResponse, MeResponse, RefreshResponse } from '../models/auth.model';

@Service()
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private apiUrl = `${environment.apiUrl}/auth`;
    private readonly ACCESS_TOKEN_KEY = 'access_token';
    private readonly REFRESH_TOKEN_KEY = 'refresh_token';
    private readonly USER_KEY = 'current_user';
    private _currentUser = signal<User | null>(null);
    readonly currentUser = this._currentUser.asReadonly();


    login(credentials: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials)
            .pipe(
                tap(response => {
                    this.saveAuthData(
                        response.data.accessToken,
                        response.data.refreshToken,
                        response.data.user
                    );
                })
            );
    }
    fetchCurrentUser(): Observable<MeResponse> {
        return this.http.get<MeResponse>(`${this.apiUrl}/me`)
            .pipe(
                tap(response => {
                    this.saveUser(response.data.user);
                })
            );
    }
    initializeAuth(): Observable<boolean> {
        if (!this.getAccessToken()) {
            return of(false);
        }
        return this.fetchCurrentUser().pipe(
            map(() => true),
            catchError(() => {
                this.performLocalLogout();
                return of(false);
            })
        );
    }
    refreshToken(): Observable<RefreshResponse> {
        return this.http.post<RefreshResponse>(`${this.apiUrl}/refresh`, {
            refreshToken: this.getRefreshToken()
        });
    }
    handleSessionExpired(){
        this.clearAuthData();
        this.router.navigate(['/login']);
    }
    getAccessToken(): string | null {
        return localStorage.getItem(this.ACCESS_TOKEN_KEY);
    }
    getRefreshToken(): string | null {
        return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }
    getStoredUser(): User | null {
        const user = localStorage.getItem(this.USER_KEY);
        return user ? JSON.parse(user) : null;
    }
    isLoggedIn(): boolean {
        return !!this.getAccessToken();
    }
    logout() {
        return this.http.post<LogoutResponse>(`${this.apiUrl}/logout`, {})
            .pipe(
                tap(() => {
                    this.performLocalLogout();
                })
            );
    }
    forceLogout() {
        this.performLocalLogout();
    }
    private saveAuthData(
        accessToken: string,
        refreshToken: string,
        user: User
    ): void {
        this.saveTokens(accessToken, refreshToken);
        this.saveUser(user);
    }
    saveTokens(accessToken: string,
        refreshToken: string): void {
        localStorage.setItem(
            this.ACCESS_TOKEN_KEY,
            accessToken
        );

        localStorage.setItem(
            this.REFRESH_TOKEN_KEY,
            refreshToken
        );
    }
    private saveUser(user: User) {
        localStorage.setItem(
            this.USER_KEY,
            JSON.stringify(user)
        );
        this._currentUser.set(user);
    }
    private clearAuthData() {
        localStorage.removeItem(this.ACCESS_TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
    }
    private performLocalLogout() {
        this.clearAuthData();
        this._currentUser.set(null);
    }
}

