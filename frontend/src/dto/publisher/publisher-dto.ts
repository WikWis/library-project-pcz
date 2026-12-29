import type {TitleLookupDTO} from "../title/title-lookup-dto.ts";

/** Publisher details and associated catalog titles. */
export interface PublisherDTO {
    /** Unique identifier of the publisher. */
    publisherId: number;
    /** Name of the publishing house. */
    name: string;
    /** Publications listed under this publisher in the catalog. */
    titles: TitleLookupDTO[];
}