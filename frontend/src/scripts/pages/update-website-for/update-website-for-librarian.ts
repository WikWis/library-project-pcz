import {AccessTokenStorage, type AccessTokenStorageInterface} from "../../../storage/access-token-storage.ts";

const accessTokenStorage: AccessTokenStorageInterface = new AccessTokenStorage();

/** Shows or hides `.librarian-only` elements based on the user's role. */
export function updateWebsiteForLibrarian(): void {
    const isLibrarian: boolean = accessTokenStorage.hasRole("librarian");
    document.querySelectorAll<HTMLElement>(".librarian-only").forEach(item => {
        item.classList.toggle("d-none", !isLibrarian);
    });
}
