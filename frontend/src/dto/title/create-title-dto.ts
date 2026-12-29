import type {AuthorLookupDTO} from "../author/author-lookup-dto.ts";
import type {PublisherLookupDTO} from "../publisher/publisher-lookup-dto.ts";

/** Request to add a publication to the catalog. */
export interface CreateTitleDTO {
    /** Full title of the publication, between 1 and 100 characters. */
    name: string;
    /** Publication date in `YYYY-MM-DD` format. */
    dateOfPublishing: string;
    /** ISBN containing 10 to 13 digits without spaces or hyphens. */
    isbn: string;
    /** One or more literary genres assigned to the title. */
    genres: string[];
    /** One or more authors selected by their catalog identifiers. */
    authors: AuthorLookupDTO[];
    /** Selected publisher, or `null` before selection. The API requires a publisher. */
    publisher: PublisherLookupDTO | null;
}