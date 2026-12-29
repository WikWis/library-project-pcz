import type {PieceLookupDTO} from "../piece/piece-lookup-dto.ts";
import type {BorrowingStatus} from "./borrowing-status.ts";

/** Reservation or loan record for a single physical copy. */
export interface BorrowingDTO {
    /** Identifier retained when a reservation becomes a loan. */
    borrowingId: number;
    /** Planned start date for a reservation or actual checkout date for a loan, in `YYYY-MM-DD` format. */
    startDate: string;
    /** Due date until the copy is returned, then the actual return date, in `YYYY-MM-DD` format. */
    endDate: string;
    /** Current stage of the reservation or loan. */
    status: BorrowingStatus;
    /** Physical copy associated with the record. */
    piece: PieceLookupDTO;
    /** Identifier of the reader who reserved or borrowed the copy. */
    userId: string;
}
