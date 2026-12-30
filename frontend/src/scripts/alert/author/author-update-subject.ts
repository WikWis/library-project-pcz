import {SaveSubject} from "../save/save-subject.ts";
import {AuthorService, type AuthorServiceInterface} from "../../../services/author-service.ts";
import type {AuthorDTO} from "../../../dto/author/author-dto.ts";
import type {UpdateAuthorDTO} from "../../../dto/author/update-author-dto.ts";

/** Handles changes to an author's name. */
export class AuthorUpdateSubject extends SaveSubject<UpdateAuthorDTO> {

    private readonly accessToken: string;

    /** Uses the access token to update authors. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Updates the author identified by `authorId` and reports the result to observers. */
    async saveElement(element: UpdateAuthorDTO): Promise<boolean> {
        const authorService: AuthorServiceInterface = new AuthorService();
        const savedAuthor: AuthorDTO | undefined = await authorService.Update(element.authorId, element, this.accessToken);

        this._isCreated = savedAuthor !== undefined
        this.notify()

        return this._isCreated;
    }

}