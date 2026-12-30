import {AccessTokenStorage, type AccessTokenStorageInterface} from "../../storage/access-token-storage.ts";

const accessTokenStorage: AccessTokenStorageInterface = new AccessTokenStorage();

/** Returns the stored token or redirects to the login page if it is missing. */
export function requireAccessToken(): string | undefined {
    const accessToken: string | undefined = accessTokenStorage.getAccessToken();
    if (!accessToken) {
        window.location.href = "/logowanie";
        return undefined;
    }

    return accessToken;
}

/** Returns the user ID from the token or redirects to the login page if the ID is missing. */
export function requireUserId(): string | undefined {
    const userId: string | undefined = accessTokenStorage.getUserId();
    if (!userId) {
        window.location.href = "/logowanie";
        return undefined;
    }

    return userId;
}

/** Checks the requested role and redirects to the login page if the token is missing. */
export function checkUserRole(role: string): boolean {
    const accessToken: string | undefined = accessTokenStorage.getAccessToken();
    if (!accessToken) {
        window.location.href = "/logowanie";
        return false;
    }

    return accessTokenStorage.hasRole(role);
}

/** Clears the saved access token when the user signs out. */
export function removeAccessToken() {
    accessTokenStorage.removeAccessToken()
}
