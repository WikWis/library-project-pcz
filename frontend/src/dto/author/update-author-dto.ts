/** Changes to the name of an existing author. */
export interface UpdateAuthorDTO {
    /** Identifier of the author to update. */
    authorId: number;
    /** Author's given name. */
    name: string;
    /** Author's family name. */
    surname: string;
}