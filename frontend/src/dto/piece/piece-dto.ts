import type {PieceState} from "./piece-state.ts";
import type {BorrowingDTO} from "../borrowing/borrowing-dto.ts";


export interface PieceDTO {
    pieceId: number;
    titleId: number;
    titleName: string | null;
    state: PieceState;
    borrowingHistory: BorrowingDTO[];
}