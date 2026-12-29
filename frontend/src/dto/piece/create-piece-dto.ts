import type {PieceState} from "./piece-state.ts";

/** Request to add a physical copy of an existing title to the inventory. */
export interface CreatePieceDTO {
    /** Identifier of the catalog title selected for the new copy. */
    titleId: number;
    /** Initial condition or archival state of the copy. */
    state: PieceState;
}