import type {BorrowingDTO} from "../../../dto/borrowing/borrowing-dto.ts";
import type {CreateBorrowingDTO} from "../../../dto/borrowing/create-borrowing-dto.ts";
import {BorrowingService, type BorrowingServiceInterface} from "../../../services/borrowing-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

export class BorrowingReserveSubject extends SaveSubject<CreateBorrowingDTO> {

    private readonly accessToken: string;
    private _errorMessage: string | undefined;

    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    get errorMessage(): string | undefined {
        return this._errorMessage;
    }

    async saveElement(element: CreateBorrowingDTO): Promise<boolean> {
        const borrowingService: BorrowingServiceInterface = new BorrowingService();
        const result: BorrowingDTO | string = await borrowingService.Reserve(element, this.accessToken)
            .catch(() => "Nie udało się połączyć z serwerem. Spróbuj ponownie później.");

        this._isCreated = typeof result !== "string" && result?.borrowingId > 0;
        this._errorMessage = typeof result === "string" ? result : undefined;
        this.notify();

        return this._isCreated;
    }
}
