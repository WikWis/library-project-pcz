import {TitleService, type TitleServiceInterface} from "../../../services/title-service.ts";
import type {TitleLookupDTO} from "../../../dto/title/title-lookup-dto.ts";
import {renderTitleTable} from "../../renderers/titles/title-table-render.ts";
import {PageSwitcher} from "../../pagination/page-switcher.ts";
import type {PageRendererInterface} from "../../pagination/page-renderer.ts";
import type {PageDataProviderInterface} from "../../pagination/page-data-provider/page-data-provider.ts";
import {setupPagination} from "../../pagination/pagination.ts";


const previousButton: HTMLButtonElement | null = document.querySelector<HTMLButtonElement>("#previous-button")
const nextButton: HTMLButtonElement | null = document.querySelector<HTMLButtonElement>("#next-button")
const publishersTableDiv: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#title-table")

if (publishersTableDiv === null) {
    throw new Error("No publisher table!");
}

const pageRenderer: PageRendererInterface<TitleLookupDTO> = new class implements PageRendererInterface<TitleLookupDTO> {
    render(data: TitleLookupDTO[]): string {
        return renderTitleTable(data);
    }
}

const pageDataProvider: PageDataProviderInterface<TitleLookupDTO> = new class implements PageDataProviderInterface<TitleLookupDTO> {
    titleService: TitleServiceInterface = new TitleService()

    async providePage(pageNumber: Number): Promise<TitleLookupDTO[]> {
        return await this.titleService.Index(undefined, pageNumber, 10);
    }

    async getPageItemCount(pageNumber: Number): Promise<Number> {
        return (await this.titleService.Index(undefined, pageNumber, 10)).length;
    }
}

const pageSwitcher: PageSwitcher<TitleLookupDTO> = new PageSwitcher<TitleLookupDTO>(pageDataProvider, pageRenderer, publishersTableDiv)

/** Loads the catalog table and sets up page navigation. */
export async function init() {
    if (previousButton === null || nextButton === null) {
        throw new Error("No all elements needed are present.");
    }

    await setupPagination(pageSwitcher, previousButton, nextButton);
}