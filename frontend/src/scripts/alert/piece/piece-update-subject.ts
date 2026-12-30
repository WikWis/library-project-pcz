import type {UpdatePieceDTO} from "../../../dto/piece/update-piece-dto.ts";
import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceService, type PieceServiceInterface} from "../../../services/piece-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

/** Handles changes to the state of a physical copy. */
export class PieceUpdateSubject extends SaveSubject<UpdatePieceDTO> {

    private readonly accessToken: string;

    /** Uses the access token to update copies. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Updates the copy identified by `pieceId` and reports the result to observers. */
    async saveElement(element: UpdatePieceDTO): Promise<boolean> {
        const pieceService: PieceServiceInterface = new PieceService();
        const savedPiece: PieceDTO | undefined = await pieceService.Update(element.pieceId, element, this.accessToken);

        this._isCreated = savedPiece !== undefined;
        this.notify();

        return this._isCreated;
    }
}
