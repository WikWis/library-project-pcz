/** Publication summary used in title lists and in author and publisher records. */
export interface TitleLookupDTO {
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
}