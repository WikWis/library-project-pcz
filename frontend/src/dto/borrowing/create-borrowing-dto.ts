/** Request to reserve a copy or check it out directly to a reader. */
export interface CreateBorrowingDTO {
    /** Requested start date in `YYYY-MM-DD` format. Direct checkout uses the current server date. */
    startDate: string;
    /** Requested due date in `YYYY-MM-DD` format, at least one day after the start date. */
    endDate: string;
    /** Reader ID for direct checkout, or `null` for reservations where the API uses the access token. */
    userId: string | null;
    /** Identifier of the physical copy to reserve or borrow. */
    pieceId: number;
}
