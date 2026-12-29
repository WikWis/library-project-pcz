/** Author summary. Title forms identify authors by ID and leave both name fields empty. */
export interface AuthorLookupDTO {
    /** Unique identifier of the author. */
    authorId: number;
    /** Author's given name. */
    name: string;
    /** Author's family name. */
    surname: string;
}