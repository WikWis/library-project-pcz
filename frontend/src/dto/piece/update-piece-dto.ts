import type {PieceState} from "./piece-state.ts";

export interface UpdatePieceDTO {
    pieceId: number;
    state: PieceState;
}