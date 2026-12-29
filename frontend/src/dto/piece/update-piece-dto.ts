import type {PieceState} from "./piece-state.ts";

/** Change to the condition or archival state of a physical copy. */
export interface UpdatePieceDTO {
    /** Identifier of the copy to update. */
    pieceId: number;
    /** New condition or archival state of the copy. */
    state: PieceState;
}