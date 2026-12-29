import type {TitleLookupDTO} from "../title/title-lookup-dto.ts";

/** Author details and the titles credited to the author. */
export interface AuthorDTO {
    /** Unique identifier of the author. */
    authorId: number;
    /** Author's given name. */
    name: string;
    /** Author's family name. */
    surname: string;
    /** Catalog titles written or co-written by the author. */
    titles: TitleLookupDTO[];
}