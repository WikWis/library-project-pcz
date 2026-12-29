import {AccessTokenStorage, type AccessTokenStorageInterface} from "../../../storage/access-token-storage.ts";

const accessTokenStorage: AccessTokenStorageInterface = new AccessTokenStorage();

export function updateWebsiteForLibrarian(): void {
    const isLibrarian: boolean = accessTokenStorage.hasRole("librarian");
    document.querySelectorAll<HTMLElement>(".librarian-only").forEach(item => {
        item.classList.toggle("d-none", !isLibrarian);
    });
}
