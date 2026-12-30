import type {CreateTitleDTO} from "../../../dto/title/create-title-dto.ts";
import {TitleService, type TitleServiceInterface} from "../../../services/title-service.ts";
import type {TitleDTO} from "../../../dto/title/title-dto.ts";
import {SaveSubject} from "../save/save-subject.ts";

/** Handles requests to add a title to the catalog. */
export class TitleSaveSubject extends SaveSubject<CreateTitleDTO> {

    private readonly accessToken: string;

    /** Uses the access token to create titles. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Submits the publication details and tells observers whether the title was added. */
    async saveElement(element: CreateTitleDTO): Promise<boolean> {
        const titleService: TitleServiceInterface = new TitleService();
        const savedTitle: TitleDTO | undefined = await titleService.Create(element, this.accessToken);

        this._isCreated = savedTitle !== undefined
        this.notify()

        return this._isCreated;
    }
}

