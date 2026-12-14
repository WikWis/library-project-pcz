import type {PieceState} from "./piece-state.ts";

export interface CreatePieceDTO {
    titleId: number;
    state: PieceState;
}