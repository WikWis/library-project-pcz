/** Name of a new author to add to the catalog. */
export interface CreateAuthorDTO {
    /** Author's given name. */
    name: string;
    /** Author's family name. */
    surname: string;
}