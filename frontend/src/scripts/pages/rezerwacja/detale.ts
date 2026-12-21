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

export async function init() {
    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken) {
        return;
    }

    if (!checkUserRole("librarian")) {
        accessAlert!.classList.remove("d-none");
        return;
    }

    const id: Number = Number(pathId);
    const borrowingDto: BorrowingDTO | undefined = Number.isInteger(id) && id.valueOf() > 0 ? await borrowingService.Details(id) : undefined;
    if (!borrowingDto) {
        notFoundMessageDiv!.hidden = false;
        return;
    }

    const piece: PieceDTO | undefined = await pieceService.Details(borrowingDto.piece.pieceId, accessToken);
    setUpAstroElements(borrowingDto, piece?.titleName ?? "Brak tytułu");
    contentDiv!.hidden = false;
}
