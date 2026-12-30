import type {BorrowingDTO} from "../../../dto/borrowing/borrowing-dto.ts";
import type {CreateBorrowingDTO} from "../../../dto/borrowing/create-borrowing-dto.ts";
import {BorrowingService, type BorrowingServiceInterface} from "../../../services/borrowing-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

/** Handles requests to reserve a physical copy for the signed-in reader. */
export class BorrowingReserveSubject extends SaveSubject<CreateBorrowingDTO> {

    private readonly accessToken: string;
    private _errorMessage: string | undefined;

    /** Uses the reader's access token for reservation requests. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Returns the error message from the last reservation attempt, if any. */
    get errorMessage(): string | undefined {
        return this._errorMessage;
    }

    /** Requests a reservation and tells observers whether the service returned a valid reservation ID. */
    async saveElement(element: CreateBorrowingDTO): Promise<boolean> {
        const borrowingService: BorrowingServiceInterface = new BorrowingService();
        const result: BorrowingDTO | string = await borrowingService.Reserve(element, this.accessToken);

        this._isCreated = typeof result !== "string" && result?.borrowingId > 0;
        this._errorMessage = typeof result === "string" ? result : undefined;
        this.notify();

        return this._isCreated;
    }
}
