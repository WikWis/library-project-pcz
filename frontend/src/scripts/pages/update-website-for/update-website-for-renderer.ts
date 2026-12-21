import {AccessTokenStorage, type AccessTokenStorageInterface} from "../../../storage/access-token-storage.ts";

const accessTokenStorage: AccessTokenStorageInterface = new AccessTokenStorage();

export function updateWebsiteForReader(): void {
    const isReader: boolean = accessTokenStorage.hasRole("reader");
    document.querySelectorAll<HTMLElement>(".reader-only").forEach(item => {
        item.classList.toggle("d-none", !isReader);
    });
}
