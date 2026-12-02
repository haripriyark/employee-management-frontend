import { Service, Inject, signal } from '@angular/core';
import { AuthService } from './auth-service';

@Service()
export class PermissionService {
    private authService = Inject(AuthService);
    hasPermission = (permission: string) => {
        const user = this.authService.currentUser();
        if (!user) {
            return false;
        }
        return (user.permissions).includes(permission);
    }
    // In progress
    hasAnyPermission = (...permissions) => {
        return false;
    }
    hasAllPermissions = (...permissions) => {
        return false;
    }
}
