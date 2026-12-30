import type {BorrowingDTO} from "../../../dto/borrowing/borrowing-dto.ts";
import {BorrowingStatus} from "../../../dto/borrowing/borrowing-status.ts";

const borrowingStatusLabels: Record<BorrowingStatus, string> = {
    [BorrowingStatus.Reserved]: "Zarezerwowany",
    [BorrowingStatus.Borrowed]: "Wypożyczony",
    [BorrowingStatus.Returned]: "Zwrócony",
};

/** Builds rows with dates and status for each loan or reservation, or a message if the history is empty. */
export function renderBorrowingHistory(borrowingHistory: BorrowingDTO[]): string {
    if (borrowingHistory.length === 0) {
        return '<tr><td colspan="3" class="text-center">Brak historii wypożyczeń.</td></tr>';
    }

    return borrowingHistory.map(borrowing => `
        <tr>
            <td>${borrowing.startDate}</td>
            <td>${borrowing.endDate}</td>
            <td>${borrowingStatusLabels[borrowing.status] ?? "Nieznany"}</td>
        </tr>`).join("\n");
}
