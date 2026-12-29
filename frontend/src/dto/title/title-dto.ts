import type {AuthorLookupDTO} from "../author/author-lookup-dto.ts";
import type {PublisherLookupDTO} from "../publisher/publisher-lookup-dto.ts";


/** Catalog entry for a publication, including its authors and publisher. */
export interface TitleDTO {
    /** Unique identifier of the catalog title. */
    titleId: number;
    /** Full title of the publication. */
    name: string;
    /** Publication date in `YYYY-MM-DD` format. */
    dateOfPublishing: string;
    /** ISBN stored as text to preserve leading zeros. */
    isbn: string;
    /** Literary genres assigned to the title. */
    genres: string[];
    /** Authors credited with the publication. */
    authors: AuthorLookupDTO[];
    /** Publisher of the title, or `null` if none is assigned. */
    publisher: PublisherLookupDTO | null;
}