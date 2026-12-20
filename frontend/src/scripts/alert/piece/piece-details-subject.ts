import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import {DetailsSubject} from "../details/details-subject.ts";

export class PieceDetailsSubject extends DetailsSubject<PieceDTO> {

    private readonly accessToken: string;

    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    async getDetailsElement(id: number): Promise<PieceDTO | undefined> {
        const pieceService: PieceServiceInterface = new PieceService();
        this._element = await pieceService.Details(id, this.accessToken).catch(() => undefined);

        this._gotElement = this._element !== undefined;
        this.notify();

        return this._element;
    }
}
