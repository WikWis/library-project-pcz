import {jwtDecode} from "jwt-decode";

export interface AccessTokenStorageInterface {
    getAccessToken(): string | undefined;

    getUserId(): string | undefined;

    getEmail(): string | undefined;

    hasRole(role: string): boolean;

    setAccessToken(accessToken: string): void;

    removeAccessToken(): void;
}

export class AccessTokenStorage implements AccessTokenStorageInterface {

    private static readonly key: string = "accessToken";
    private static readonly userIdClaim: string = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
    private static readonly emailClaim: string = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";
    private static readonly roleClaim: string = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

    getAccessToken(): string | undefined {
        return localStorage.getItem(AccessTokenStorage.key) ?? undefined;
    }

    private getClaim<T = string>(name: string): T | undefined {
        const accessToken: string | undefined = this.getAccessToken();
        if (!accessToken) {
            return undefined;
        }

        const payload: Record<string, T> = jwtDecode<Record<string, T>>(accessToken);
        return payload[name];
    }

    getUserId(): string | undefined {
        return this.getClaim(AccessTokenStorage.userIdClaim);
    }

    getEmail(): string | undefined {
        return this.getClaim(AccessTokenStorage.emailClaim);
    }

    hasRole(role: string): boolean {
        const roles: string | string[] | undefined = this.getClaim<string | string[]>(AccessTokenStorage.roleClaim);
        return Array.isArray(roles) ? roles.includes(role) : roles === role;
    }

    setAccessToken(accessToken: string): void {
        localStorage.setItem(AccessTokenStorage.key, accessToken);
    }

    removeAccessToken(): void {
        localStorage.removeItem(AccessTokenStorage.key);
    }
}
