import type {PageDataProviderInterface} from "./page-data-provider.ts";
import type {TitleLookupDTO} from "../../../dto/title/title-lookup-dto.ts";
import {TitleService, type TitleServiceInterface} from "../../../services/title-service.ts";

/** Loads pages of titles by a single author. */
export class TitleLookupPageDataProvider implements PageDataProviderInterface<TitleLookupDTO> {
    private readonly titleService: TitleServiceInterface = new TitleService()
    private readonly authorId: Number;

    /** Sets the author ID used to filter titles. */
    constructor(authorId: Number) {
        this.authorId = authorId;
    }


    /** Fetches up to ten titles for the requested page. */
    async providePage(pageNumber: Number): Promise<TitleLookupDTO[]> {
        return await this.titleService.Index(this.authorId, pageNumber, 10);
    }

    /** Fetches the requested page and counts the titles it contains. */
    async getPageItemCount(pageNumber: Number): Promise<Number> {
        return (await this.titleService.Index(this.authorId, pageNumber, 10)).length;
    }
}