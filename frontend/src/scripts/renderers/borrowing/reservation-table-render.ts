import type {BorrowingDTO} from "../../../dto/borrowing/borrowing-dto.ts";
import {BorrowingStatus} from "../../../dto/borrowing/borrowing-status.ts";
import {PieceState} from "../../../dto/piece/piece-state.ts";

const borrowingStatusLabels: Record<BorrowingStatus, string> = {
    [BorrowingStatus.Reserved]: "Zarezerwowany",
    [BorrowingStatus.Borrowed]: "Wypożyczony",
    [BorrowingStatus.Returned]: "Zwrócony",
};

const pieceStateLabels: Record<PieceState, string> = {
    [PieceState.Good]: "Dobry",
    [PieceState.Damaged]: "Uszkodzony",
    [PieceState.Archived]: "Zarchiwizowany",
};

function renderReservationTableRowLibrarian(borrowing: BorrowingDTO, titleNames: Map<number, string>): string {
    return `
    <tr data-borrowing-id="${borrowing.borrowingId}">
                <td>${borrowing.borrowingId}</td>
                <td>${titleNames.get(borrowing.piece.titleId)}</td>
                <td>${borrowing.userId}</td>
                <td>${pieceStateLabels[borrowing.piece.state] ?? "Nieznany"}</td>
                <td>${borrowingStatusLabels[borrowing.status] ?? "Nieznany"}</td>
                <td><a href="/rezerwacja/detale?id=${borrowing.borrowingId}">Detale</a></td>
    </tr>`;
}

function renderReservationTableRowUser(borrowing: BorrowingDTO, titleNames: Map<number, string>): string {
    return `
    <tr data-borrowing-id="${borrowing.borrowingId}">
                <td>${borrowing.borrowingId}</td>
                <td>${titleNames.get(borrowing.piece.titleId)}</td>
                <td>${borrowing.userId}</td>
                <td>${pieceStateLabels[borrowing.piece.state] ?? "Nieznany"}</td>
                <td>${borrowingStatusLabels[borrowing.status] ?? "Nieznany"}</td>
                <td>
                    <button id="return-button" borrowing-id="${borrowing.borrowingId}" type="button" class="btn btn-primary" data-bs-toggle="modal"
                            data-bs-target="#confirmReturnModal">Zwróć</button>
                </td>
    </tr>`;
}

/** Builds a table of reservations and loans with action buttons for readers or detail links for librarians. */
export function renderReservationTable(borrowings: BorrowingDTO[], titleNames: Map<number, string>, isReader: boolean): string {
    const tableRows: string = borrowings.map(borrowing =>
        isReader ? renderReservationTableRowUser(borrowing, titleNames) : renderReservationTableRowLibrarian(borrowing, titleNames)
    ).join("\n");

    return `
        <table class="table table-striped table-bordered align-middle">
            <thead>
            <tr>
                <th scope="col">Id</th>
                <th scope="col">Tytuł</th>
                <th scope="col">Użytkownik</th>
                <th scope="col">Stan egzemplarza</th>
                <th scope="col">Status</th>
                <th scope="col">Rezerwacja</th>
            </tr>
            </thead>
            <tbody>
                ${tableRows}
            </tbody>
        </table>
    `;
}
