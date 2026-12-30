import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import {DetailsSubject} from "../details/details-subject.ts";

/** Shares details of a physical copy with observers. */
export class PieceDetailsSubject extends DetailsSubject<PieceDTO> {

    private readonly accessToken: string;

    /** Uses the access token to request copy details. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Loads a copy and its borrowing history by copy ID and notifies observers. */
    async getDetailsElement(id: number): Promise<PieceDTO | undefined> {
        const pieceService: PieceServiceInterface = new PieceService();
        this._element = await pieceService.Details(id, this.accessToken);

        this._gotElement = this._element !== undefined;
        this.notify();

        return this._element;
    }
}
