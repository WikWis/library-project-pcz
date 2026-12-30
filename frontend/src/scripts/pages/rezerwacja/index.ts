import {checkUserRole, requireAccessToken} from "../../auth/require-access-token.ts";
import {BorrowingService, type BorrowingServiceInterface} from "../../../services/borrowing-service.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import type {BorrowingDTO} from "../../../dto/borrowing/borrowing-dto.ts";
import {BorrowingStatus} from "../../../dto/borrowing/borrowing-status.ts";
import {renderReservationTable} from "../../renderers/borrowing/reservation-table-render.ts";
import type {PageDataProviderInterface} from "../../pagination/page-data-provider/page-data-provider.ts";
import type {PageRendererInterface} from "../../pagination/page-renderer.ts";
import {PageSwitcher} from "../../pagination/page-switcher.ts";
import {setupPagination} from "../../pagination/pagination.ts";

const previousButton: HTMLButtonElement | null = document.querySelector<HTMLButtonElement>("#previous-button")
const nextButton: HTMLButtonElement | null = document.querySelector<HTMLButtonElement>("#next-button")
const reservationTableDiv: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#reservations-table")
const reservations: HTMLElement | null = document.querySelector<HTMLElement>("#reservations")
const accessAlert: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#reservation-danger-alert")
const loadAlert: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#reservation-load-error")

const pageSize = 10;
let borrowings: BorrowingDTO[] = [];
const titleNames = new Map<number, string>();

async function getAllBorrowings(batchSize = 100): Promise<BorrowingDTO[]> {
    const borrowingService: BorrowingServiceInterface = new BorrowingService();
    const statuses: BorrowingStatus[] = [BorrowingStatus.Reserved, BorrowingStatus.Borrowed, BorrowingStatus.Returned];
    const result: BorrowingDTO[] = [];

    for (const status of statuses) {
        let page = 0;
        let batch: BorrowingDTO[];
        do {
            batch = await borrowingService.Index(status, undefined, page, batchSize);
            result.push(...batch);
            page++;
        } while (batch.length > 0);
    }

    return result;
}

async function loadTitleNames(page: BorrowingDTO[], accessToken: string): Promise<void> {
    const pieceService: PieceServiceInterface = new PieceService();

    await Promise.all(page.map(async ({piece}) => {
        if (piece.titleId && titleNames.has(piece.titleId)) {
            return;
        }

        const details = await pieceService.Details(piece.pieceId, accessToken);
        if (details) {
            piece.titleId = details.titleId;
        }
        titleNames.set(piece.titleId, details?.titleName ?? titleNames.get(piece.titleId) ?? "Brak tytułu");
    }));
}

const pageDataProvider: PageDataProviderInterface<BorrowingDTO> = new class implements PageDataProviderInterface<BorrowingDTO> {

    async getPageItemCount(pageNumber: Number): Promise<Number> {
        return this.getPage(pageNumber).length;
    }

    async providePage(pageNumber: Number): Promise<BorrowingDTO[]> {
        const accessToken: string | undefined = requireAccessToken();
        if (!accessToken) {
            return [];
        }

        const page: BorrowingDTO[] = this.getPage(pageNumber);
        await loadTitleNames(page, accessToken);
        return page;
    }

    private getPage(pageNumber: Number): BorrowingDTO[] {
        const start: number = pageNumber.valueOf() * pageSize;
        return borrowings.slice(start, start + pageSize);
    }
}

const pageRenderer: PageRendererInterface<BorrowingDTO> = new class implements PageRendererInterface<BorrowingDTO> {
    render(data: BorrowingDTO[]): string {
        return renderReservationTable(data, titleNames, checkUserRole("reader"));
    }
}

/** Shows librarians a paginated list of reservations, active loans and returns. */
export async function init() {
    if (reservationTableDiv === null || previousButton === null || nextButton === null ||
        reservations === null || accessAlert === null || loadAlert === null) {
        throw new Error("Not every element is present!");
    }

    if (!requireAccessToken()) {
        return;
    }

    if (!checkUserRole("librarian")) {
        accessAlert.classList.remove("d-none");
        return;
    }

    previousButton.disabled = true;
    nextButton.disabled = true;
    reservations.classList.remove("d-none");

    borrowings = await getAllBorrowings();

    const pageSwitcher: PageSwitcher<BorrowingDTO> = new PageSwitcher<BorrowingDTO>(pageDataProvider, pageRenderer, reservationTableDiv)

    await setupPagination(pageSwitcher, previousButton, nextButton);
}
