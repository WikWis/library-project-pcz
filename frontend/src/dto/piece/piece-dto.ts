import type {PieceState} from "./piece-state.ts";
import type {BorrowingDTO} from "../borrowing/borrowing-dto.ts";


/** Details of a physical copy, including its title and borrowing history. */
export interface PieceDTO {
    /** Unique identifier of the physical copy. */
    pieceId: number;
    /** Identifier of the catalog title this copy belongs to. */
    titleId: number;
    /** Name of the associated title, or `null` if unavailable. */
    titleName: string | null;
    /** Current condition or archival state of the copy. */
    state: PieceState;
    /** Reservation and loan records for this copy. */
    borrowingHistory: BorrowingDTO[];
}