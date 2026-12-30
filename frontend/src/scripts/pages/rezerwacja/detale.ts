import {checkUserRole, requireAccessToken} from "../../auth/require-access-token.ts";
import type {BorrowingDTO} from "../../../dto/borrowing/borrowing-dto.ts";
import {BorrowingService, type BorrowingServiceInterface} from "../../../services/borrowing-service.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import {BorrowingStatus} from "../../../dto/borrowing/borrowing-status.ts";
import {PieceState} from "../../../dto/piece/piece-state.ts";
import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";

const params: URLSearchParams = new URLSearchParams(window.location.search);
const pathId: string | null = params.get("id");

const notFoundMessageDiv = document.querySelector<HTMLDivElement>("#not-found-message")
const contentDiv = document.querySelector<HTMLDivElement>("#content")
const accessAlert = document.querySelector<HTMLDivElement>("#reservation-danger-alert")

const borrowingIdSpan = document.querySelector<HTMLSpanElement>("#borrowing-id")
const titleNameSpan = document.querySelector<HTMLSpanElement>("#title-name")
const userIdSpan = document.querySelector<HTMLSpanElement>("#user-id")
const startDateSpan = document.querySelector<HTMLSpanElement>("#borrowing-start-date")
const endDateSpan = document.querySelector<HTMLSpanElement>("#borrowing-end-date")
const pieceStateSpan = document.querySelector<HTMLSpanElement>("#piece-state")
const borrowingStatusSpan = document.querySelector<HTMLSpanElement>("#borrowing-status")

const confirmButton = document.querySelector<HTMLButtonElement>("#confirm-button")
const confirmBorrowingButton = document.querySelector<HTMLButtonElement>("#confirmBorrowingButton")
const confirmErrorAlert = document.querySelector<HTMLDivElement>("#reservation-confirm-error")
const confirmErrorMessage = document.querySelector<HTMLSpanElement>("#reservation-confirm-error span")

const returnButton = document.querySelector<HTMLButtonElement>("#return-button")
const confirmReturnButton = document.querySelector<HTMLButtonElement>("#confirmReturnButton")
const returnErrorAlert = document.querySelector<HTMLDivElement>("#reservation-return-error")
const returnErrorMessage = document.querySelector<HTMLSpanElement>("#reservation-return-error span")

const deleteButton = document.querySelector<HTMLButtonElement>("#delete-button")
const confirmRemoveButton = document.querySelector<HTMLButtonElement>("#confirmRemoveButton")
const errorAlert = document.querySelector<HTMLDivElement>("#reservation-delete-error")
const errorMessage = document.querySelector<HTMLSpanElement>("#reservation-delete-error")

const borrowingService: BorrowingServiceInterface = new BorrowingService();
const pieceService: PieceServiceInterface = new PieceService();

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

function setUpAstroElements(borrowingDto: BorrowingDTO, titleName: string) {
    borrowingIdSpan!.innerText = borrowingDto.borrowingId.toString()
    titleNameSpan!.innerText = titleName
    userIdSpan!.innerText = borrowingDto.userId
    startDateSpan!.innerText = borrowingDto.startDate
    endDateSpan!.innerText = borrowingDto.endDate
    pieceStateSpan!.innerText = pieceStateLabels[borrowingDto.piece.state] ?? "Nieznany"
    borrowingStatusSpan!.innerText = borrowingStatusLabels[borrowingDto.status] ?? "Nieznany"
}

async function confirmBorrowing(borrowingId: number, accessToken: string): Promise<void> {
    confirmErrorAlert!.classList.add("d-none");
    const result: BorrowingDTO | string = await borrowingService.Confirm(borrowingId, accessToken);

    if (typeof result === "string") {
        confirmErrorMessage!.textContent = result;
        confirmErrorAlert!.classList.remove("d-none");
        confirmButton!.disabled = false;
        deleteButton!.disabled = false;
        return;
    }

    window.location.href = "/rezerwacja";
}

async function returnBorrowing(borrowingId: number, accessToken: string): Promise<void> {
    returnErrorAlert!.classList.add("d-none");
    const result: BorrowingDTO | string = await borrowingService.Return(borrowingId, accessToken);

    if (typeof result === "string") {
        returnErrorMessage!.textContent = result;
        returnErrorAlert!.classList.remove("d-none");
        return;
    }

    window.location.href = "/rezerwacja";
}

async function deleteBorrowing(borrowingId: number, accessToken: string): Promise<void> {
    errorAlert!.classList.add("d-none");
    const result: boolean | string = await borrowingService.Delete(borrowingId, accessToken);

    if (typeof result === "string") {
        errorMessage!.textContent = result;
        errorAlert!.classList.remove("d-none");
        return;
    }

    if (!result) {
        contentDiv!.hidden = true;
        notFoundMessageDiv!.hidden = false;

        return;
    }

    window.location.href = "/rezerwacja";
}

/** Shows librarians which records they can confirm, mark as returned or delete based on their status. */
export async function init() {
    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken || confirmBorrowingButton === null || confirmButton === null ||
        confirmReturnButton === null || returnButton === null || confirmRemoveButton === null || deleteButton === null) {
        return;
    }

    if (!checkUserRole("librarian")) {
        accessAlert!.classList.remove("d-none");
        return;
    }

    const id: Number = Number.parseInt(pathId ?? "0");
    const borrowingDto: BorrowingDTO | undefined = await borrowingService.Details(id);
    if (!borrowingDto) {
        notFoundMessageDiv!.hidden = false;
        contentDiv!.hidden = true;
        return;
    }
    const piece: PieceDTO | undefined = await pieceService.Details(borrowingDto.piece.pieceId, accessToken);

    setUpAstroElements(borrowingDto, piece?.titleName ?? "Brak tytułu");
    contentDiv!.hidden = false;

    // Init confirm button
    confirmButton.disabled = borrowingDto.status !== BorrowingStatus.Reserved;
    confirmBorrowingButton.onclick = async () => {
        const accessToken: string | undefined = requireAccessToken();
        if (!accessToken || confirmButton.disabled) {
            return;
        }
        await confirmBorrowing(borrowingDto.borrowingId, accessToken);
    }

    // Init return button
    returnButton.disabled = borrowingDto.status !== BorrowingStatus.Borrowed;
    confirmReturnButton.onclick = async () => {
        const accessToken: string | undefined = requireAccessToken();
        if (!accessToken || returnButton.disabled) {
            return;
        }
        await returnBorrowing(borrowingDto.borrowingId, accessToken);
    }

    // Init delete button
    deleteButton.disabled = borrowingDto.status !== BorrowingStatus.Reserved && borrowingDto.status !== BorrowingStatus.Returned
    confirmRemoveButton.onclick = async () => {
        const accessToken: string | undefined = requireAccessToken();
        if (!accessToken || deleteButton.disabled) {
            return;
        }
        await deleteBorrowing(borrowingDto.borrowingId, accessToken);
    }
}
