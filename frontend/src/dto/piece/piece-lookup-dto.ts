import type {PieceState} from "./piece-state.ts";


export interface PieceLookupDTO {
    pieceId: number;
    titleId: number;
    state: PieceState;
}