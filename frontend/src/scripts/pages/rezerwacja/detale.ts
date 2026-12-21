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
const pieceStateSpan = document.querySelector<HTMLSpanElement>("#piece-state")
const borrowingStatusSpan = document.querySelector<HTMLSpanElement>("#borrowing-status")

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
    pieceStateSpan!.innerText = pieceStateLabels[borrowingDto.piece.state] ?? "Nieznany"
    borrowingStatusSpan!.innerText = borrowingStatusLabels[borrowingDto.status] ?? "Nieznany"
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

export async function init() {
    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken || confirmRemoveButton === null || deleteButton === null) {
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

    if (borrowingDto.status !== BorrowingStatus.Reserved && borrowingDto.status !== BorrowingStatus.Returned) {
        deleteButton.disabled = true;
        return;
    }

    confirmRemoveButton.onclick = async () => {
        const accessToken: string | undefined = requireAccessToken();
        if (!accessToken || deleteButton.disabled) {
            return;
        }
        await deleteBorrowing(borrowingDto.borrowingId, accessToken);
    }
}
