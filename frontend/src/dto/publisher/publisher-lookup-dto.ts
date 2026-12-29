/** Publisher summary used in lists and title records. */
export interface PublisherLookupDTO {
    /** Unique identifier of the publisher. */
    publisherId: number;
    /** Publisher name. Title forms may send an empty string when selecting by ID. */
    name: string;
}