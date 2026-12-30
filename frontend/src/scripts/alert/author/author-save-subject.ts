import type {CreateAuthorDTO} from "../../../dto/author/create-author-dto.ts";
import {SaveSubject} from "../save/save-subject.ts";
import {AuthorService, type AuthorServiceInterface} from "../../../services/author-service.ts";
import type {AuthorDTO} from "../../../dto/author/author-dto.ts";

/** Handles requests to add an author to the catalog. */
export class AuthorSaveSubject extends SaveSubject<CreateAuthorDTO> {

    private readonly accessToken: string;

    /** Uses the access token to create authors. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Submits the author's name and tells observers whether the author was added. */
    async saveElement(element: CreateAuthorDTO): Promise<boolean> {
        const authorService: AuthorServiceInterface = new AuthorService();
        const savedAuthor: AuthorDTO | undefined = await authorService.Create(element, this.accessToken);

        this._isCreated = savedAuthor !== undefined
        this.notify()

        return this._isCreated;
    }

}