import {jwtDecode} from "jwt-decode";

export interface AccessTokenStorageInterface {
    getAccessToken(): string | undefined;

    getUserId(): string | undefined;

    hasRole(role: string): boolean;

    setAccessToken(accessToken: string): void;

    removeAccessToken(): void;
}

export class AccessTokenStorage implements AccessTokenStorageInterface {

    private static readonly key: string = "accessToken";
    private static readonly userIdClaim: string = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
    private static readonly roleClaim: string = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

    getAccessToken(): string | undefined {
        return localStorage.getItem(AccessTokenStorage.key) ?? undefined;
    }

    getUserId(): string | undefined {
        const accessToken: string | undefined = this.getAccessToken();
        if (!accessToken) {
            return undefined;
        }

        const payload: Record<string, string> = jwtDecode<Record<string, string>>(accessToken);
        return payload[AccessTokenStorage.userIdClaim]
    }

    hasRole(role: string): boolean {
        const accessToken: string | undefined = this.getAccessToken();
        if (!accessToken) {
            return false;
        }

        const payload: Record<string, string> = jwtDecode<Record<string, string>>(accessToken);
        const payloadRole: string | undefined = payload[AccessTokenStorage.roleClaim]

        return payloadRole !== undefined && payloadRole === role;
    }

    setAccessToken(accessToken: string): void {
        localStorage.setItem(AccessTokenStorage.key, accessToken);
    }

    removeAccessToken(): void {
        localStorage.removeItem(AccessTokenStorage.key);
    }
}
