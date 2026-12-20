import type {CreatePieceDTO} from "../../../dto/piece/create-piece-dto.ts";
import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

export class PieceSaveSubject extends SaveSubject<CreatePieceDTO> {

    private readonly accessToken: string;

    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    async saveElement(element: CreatePieceDTO): Promise<boolean> {
        const pieceService: PieceServiceInterface = new PieceService();
        const savedPiece: PieceDTO | undefined = await pieceService.Create(element.titleId, element, this.accessToken)
            .catch(() => undefined);

        this._isCreated = savedPiece !== undefined;
        this.notify();

        return this._isCreated;
    }
}
