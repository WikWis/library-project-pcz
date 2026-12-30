import type {CreatePieceDTO} from "../../../dto/piece/create-piece-dto.ts";
import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

/** Handles requests to add a physical copy of an existing title. */
export class PieceSaveSubject extends SaveSubject<CreatePieceDTO> {

    private readonly accessToken: string;

    /** Uses the access token to add copies to the inventory. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Adds a copy for the selected title and tells observers whether it was saved. */
    async saveElement(element: CreatePieceDTO): Promise<boolean> {
        const pieceService: PieceServiceInterface = new PieceService();
        const savedPiece: PieceDTO | undefined = await pieceService.Create(element.titleId, element, this.accessToken);

        this._isCreated = savedPiece !== undefined;
        this.notify();

        return this._isCreated;
    }
}
