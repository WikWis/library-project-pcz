import type {PieceState} from "./piece-state.ts";


/** Copy summary used in inventory lists and borrowing records. */
export interface PieceLookupDTO {
    /** Unique identifier of the physical copy. */
    pieceId: number;
    /** Identifier of the catalog title this copy belongs to. */
    titleId: number;
    /** Current condition or archival state of the copy. */
    state: PieceState;
}