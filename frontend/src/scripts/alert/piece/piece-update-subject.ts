import type {UpdatePieceDTO} from "../../../dto/piece/update-piece-dto.ts";
import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

export class PieceUpdateSubject extends SaveSubject<UpdatePieceDTO> {

    private readonly accessToken: string;

    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    async saveElement(element: UpdatePieceDTO): Promise<boolean> {
        const pieceService: PieceServiceInterface = new PieceService();
        const savedPiece: PieceDTO | undefined = await pieceService.Update(element.pieceId, element, this.accessToken);

        this._isCreated = savedPiece !== undefined;
        this.notify();

        return this._isCreated;
    }
}
