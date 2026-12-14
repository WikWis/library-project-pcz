export interface AccessTokenStorageInterface {
    getAccessToken(): string | undefined;

    setAccessToken(accessToken: string): void;

    removeAccessToken(): void;
}

export class AccessTokenStorage implements AccessTokenStorageInterface {

    private static readonly key: string = "accessToken";

    getAccessToken(): string | undefined {
        return localStorage.getItem(AccessTokenStorage.key) ?? undefined;
    }

    setAccessToken(accessToken: string): void {
        localStorage.setItem(AccessTokenStorage.key, accessToken);
    }

    removeAccessToken(): void {
        localStorage.removeItem(AccessTokenStorage.key);
    }
}
