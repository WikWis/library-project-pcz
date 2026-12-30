import type {UpdateTitleDTO} from "../../../dto/title/update-title-dto.ts";
import {TitleService, type TitleServiceInterface} from "../../../services/title-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

/** Handles changes to an existing catalog title. */
export class TitleUpdateSubject extends SaveSubject<UpdateTitleDTO> {

    private readonly accessToken: string;

    /** Uses the access token to update titles. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Updates the title identified by `titleId` and reports the result to observers. */
    async saveElement(element: UpdateTitleDTO): Promise<boolean> {
        const titleService: TitleServiceInterface = new TitleService();
        const savedTitle = await titleService.Update(element.titleId, element, this.accessToken);

        this._isCreated = savedTitle !== undefined;
        this.notify();

        return this._isCreated;
    }

}