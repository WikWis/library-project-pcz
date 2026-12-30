import {jwtDecode} from "jwt-decode";

/** Operations for storing an access token and reading user details from it. */
export interface AccessTokenStorageInterface {
    /** Returns the saved token or `undefined` if none is stored. */
    getAccessToken(): string | undefined;

    /** Reads the user ID from the token. */
    getUserId(): string | undefined;

    /** Reads the user's email address from the token. */
    getEmail(): string | undefined;

    /** Checks whether the token includes the given role. */
    hasRole(role: string): boolean;

    /** Saves the access token for later requests. */
    setAccessToken(accessToken: string): void;

    /** Removes the saved access token. */
    removeAccessToken(): void;
}

/** Stores the JWT in `localStorage` and decodes its claims for the frontend. */
export class AccessTokenStorage implements AccessTokenStorageInterface {

    private static readonly key: string = "accessToken";
    private static readonly userIdClaim: string = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
    private static readonly emailClaim: string = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";
    private static readonly roleClaim: string = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

    /** Reads the `accessToken` entry from `localStorage`. */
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

    /** Returns the user ID or `undefined` if the token or ID claim is missing. */
    getUserId(): string | undefined {
        return this.getClaim(AccessTokenStorage.userIdClaim);
    }

    /** Returns the email address or `undefined` if the token or email claim is missing. */
    getEmail(): string | undefined {
        return this.getClaim(AccessTokenStorage.emailClaim);
    }

    /** Checks the requested role against a single role or a list of roles in the token. */
    hasRole(role: string): boolean {
        const roles: string | string[] | undefined = this.getClaim<string | string[]>(AccessTokenStorage.roleClaim);
        return Array.isArray(roles) ? roles.includes(role) : roles === role;
    }

    /** Saves the token in `localStorage`, replacing any previous token. */
    setAccessToken(accessToken: string): void {
        localStorage.setItem(AccessTokenStorage.key, accessToken);
    }

    /** Deletes the `accessToken` entry from `localStorage`. */
    removeAccessToken(): void {
        localStorage.removeItem(AccessTokenStorage.key);
    }
}
