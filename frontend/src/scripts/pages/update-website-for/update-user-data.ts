import {AccessTokenStorage, type AccessTokenStorageInterface} from "../../../storage/access-token-storage.ts";
import {updateWebsiteForLibrarian} from "./update-website-for-librarian.ts";
import {updateWebsiteForReader} from "./update-website-for-renderer.ts";

const accessTokenStorage: AccessTokenStorageInterface = new AccessTokenStorage();

/** Updates the guest menu, user email and role-specific controls using the stored access token. */
export function updateUserData(): void {
    const isLoggedIn: boolean = accessTokenStorage.getAccessToken() !== undefined;

    const guestMenu = document.querySelector<HTMLDivElement>("#menu-guest");
    const userData = document.querySelector<HTMLDivElement>("#menu-user-data");
    const userEmail = document.querySelector<HTMLDivElement>("#menu-user-email");

    guestMenu!.classList.toggle("d-none", isLoggedIn);
    userData!.classList.toggle("d-none", !isLoggedIn);
    userEmail!.textContent = accessTokenStorage.getEmail() ?? "";

    updateWebsiteForLibrarian();
    updateWebsiteForReader();
}
