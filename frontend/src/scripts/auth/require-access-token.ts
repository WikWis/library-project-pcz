import {AccessTokenStorage, type AccessTokenStorageInterface} from "../../storage/access-token-storage.ts";

const accessTokenStorage: AccessTokenStorageInterface = new AccessTokenStorage();

export function requireAccessToken(): string | undefined {
    const accessToken: string | undefined = accessTokenStorage.getAccessToken();
    if (!accessToken) {
        window.location.href = "/logowanie";
        return undefined;
    }

    return accessToken;
}

export function requireUserId(): string | undefined {
    const userId: string | undefined = accessTokenStorage.getUserId();
    if (!userId) {
        window.location.href = "/logowanie";
        return undefined;
    }

    return userId;
}

export function checkUserRole(role: string): boolean {
    const accessToken: string | undefined = accessTokenStorage.getAccessToken();
    if (!accessToken) {
        window.location.href = "/logowanie";
        return false;
    }

    return accessTokenStorage.hasRole(role);
}

export function removeAccessToken() {
    accessTokenStorage.removeAccessToken()
}
