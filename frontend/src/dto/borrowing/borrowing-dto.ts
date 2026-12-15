import type {PieceLookupDTO} from "../piece/piece-lookup-dto.ts";
import type {BorrowingStatus} from "./borrowing-status.ts";

export interface BorrowingDTO {
    borrowingId: number;
    startDate: string;
    endDate: string;
    status: BorrowingStatus;
    piece: PieceLookupDTO;
    userId: string;
}
