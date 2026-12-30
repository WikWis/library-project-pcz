import {requireAccessToken} from "../../auth/require-access-token.ts";
import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceState} from "../../../dto/piece/piece-state.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import {renderBorrowingHistory} from "../../renderers/piece/piece-details-render.ts";

const params: URLSearchParams = new URLSearchParams(window.location.search);
const pathId: string | null = params.get("id");

const notFoundMessageDiv = document.querySelector<HTMLDivElement>("#not-found-message")
const contentDiv = document.querySelector<HTMLDivElement>("#content")

const pieceIdSpan = document.querySelector<HTMLSpanElement>("#piece-id")
const titleNameSpan = document.querySelector<HTMLSpanElement>("#title-name")
const pieceStateSpan = document.querySelector<HTMLSpanElement>("#piece-state")
const borrowingHistoryBody = document.querySelector<HTMLTableSectionElement>("#borrowing-history")

const editButton = document.querySelector<HTMLAnchorElement>("#edit-button")
const confirmRemoveButton = document.querySelector<HTMLButtonElement>("#confirmRemoveButton")
const errorAlert = document.querySelector<HTMLDivElement>("#piece-danger-alert")

const pieceService: PieceServiceInterface = new PieceService();

const pieceStateLabels: Record<PieceState, string> = {
    [PieceState.Good]: "Dobry",
    [PieceState.Damaged]: "Uszkodzony",
    [PieceState.Archived]: "Zarchiwizowany",
};

function setUpAstroElements(pieceDto: PieceDTO) {
    pieceIdSpan!.innerText = pieceDto.pieceId.toString()
    titleNameSpan!.innerText = pieceDto.titleName ?? "Brak tytułu"
    pieceStateSpan!.innerText = pieceStateLabels[pieceDto.state] ?? "Nieznany"
    borrowingHistoryBody!.innerHTML = renderBorrowingHistory(pieceDto.borrowingHistory)
    editButton!.href = `/egzemplarz/edytuj?id=${pieceDto.pieceId}`
}

/** Shows the copy and its borrowing history, sets the edit link and handles deletion. */
export async function init() {
    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken || confirmRemoveButton === null || errorAlert === null) {
        return;
    }

    const id: number = Number(pathId ?? "0");
    const pieceDto: PieceDTO | undefined = await pieceService.Details(id, accessToken);
    if (!pieceDto) {
        notFoundMessageDiv!.hidden = false;
        return;
    }

    setUpAstroElements(pieceDto);
    contentDiv!.hidden = false;

    confirmRemoveButton.onclick = async () => {
        const accessToken: string | undefined = requireAccessToken();
        if (!accessToken) {
            return;
        }

        const isDeleted: boolean = await pieceService.Delete(pieceDto.pieceId, accessToken);
        if (!isDeleted) {
            errorAlert.classList.remove("d-none");
            return;
        }

        window.location.href = "/egzemplarz";
    }
}
