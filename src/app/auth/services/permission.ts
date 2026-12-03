import { Service, inject } from '@angular/core';
import { AuthService } from './auth-service';

@Service()
export class PermissionService {
    private authService = inject(AuthService);
    hasPermission = (permission: string): boolean => {
        return this.permissions.includes(permission);
    }
    hasAnyPermission = (...permissions: string[]): boolean => {
        return permissions.some(permission => this.permissions.includes(permission));
    }
    hasAllPermissions = (...permissions: string[]): boolean => {
        return permissions.every(permission => this.permissions.includes(permission));
    }
    hasRole(role: string): boolean {
        return this.userRole.toLowerCase() === role.toLowerCase();
    }
    private get permissions(): string[] {
        return this.authService.currentUser()?.permissions ?? [];
    }
    private get userRole(): string {
        return this.authService.currentUser()?.role ?? "";
    }
}
