import {jwtDecode} from "jwt-decode";

export interface AccessTokenStorageInterface {
    getAccessToken(): string | undefined;

    getUserId(): string | undefined;

    setAccessToken(accessToken: string): void;

    removeAccessToken(): void;
}

export class AccessTokenStorage implements AccessTokenStorageInterface {

    private static readonly key: string = "accessToken";
    private static readonly userIdClaim: string = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";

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

    setAccessToken(accessToken: string): void {
        localStorage.setItem(AccessTokenStorage.key, accessToken);
    }

    removeAccessToken(): void {
        localStorage.removeItem(AccessTokenStorage.key);
    }
}
