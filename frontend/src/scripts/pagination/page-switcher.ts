import {type PageNumberInterface, PageNumberProvider} from "./page-number-provider.ts";
import type {PageRendererInterface} from "./page-renderer.ts";
import type {PageDataProviderInterface} from "./page-data-provider/page-data-provider.ts";

/** Controls navigation between pages of a list. */
export interface PageSwitcherInterface {
    /** Shows the next page. */
    nextPage(): void;

    /** Shows the previous page. */
    previousPage(): void;
}

/** Loads items and replaces the contents of the page container with the rendered HTML. */
export class PageSwitcher<T> implements PageSwitcherInterface {

    private pageNumberProvider: PageNumberInterface;
    private pageRenderer: PageRendererInterface<T>;
    private pageContainer: Element;
    private pageDataProvider: PageDataProviderInterface<T>
    private readonly onPageRendered?: () => void;

    /** Sets the data provider, renderer, container and optional callback to run after each render. */
    constructor(
        pageDataProvider: PageDataProviderInterface<T>,
        pageRenderer: PageRendererInterface<T>,
        pageContainer: Element,
        onPageRendered?: () => void,
    ) {
        this.pageNumberProvider = new PageNumberProvider();
        this.pageRenderer = pageRenderer;
        this.pageContainer = pageContainer;
        this.pageDataProvider = pageDataProvider
        this.onPageRendered = onPageRendered;
    }

    private async changePage(pageNumber: Number): Promise<void> {
        const data: T[] = await this.pageDataProvider.providePage(pageNumber);
        this.pageContainer.innerHTML = this.pageRenderer.render(data);
        this.onPageRendered?.();
    }

    /** Loads and displays the next page. */
    public async nextPage(): Promise<void> {
        const pageNumber = this.pageNumberProvider.provideNext();
        await this.changePage(pageNumber);
    }

    /** Loads the previous page or reloads the first page if already there. */
    public async previousPage(): Promise<void> {
        const pageNumber = this.pageNumberProvider.providePrevious();
        await this.changePage(pageNumber);
    }

    /** Returns the current page number, starting at zero. */
    public getCurrentPage(): Number {
        return this.pageNumberProvider.lookUp();
    }

    /** Asks the data provider how many items are on the current page. */
    async getPageItemCount(): Promise<Number> {
        return await this.pageDataProvider.getPageItemCount(this.pageNumberProvider.lookUp());
    }

    /** Displays the current page without changing its number. */
    public async initialize(): Promise<void> {
        await this.changePage(this.pageNumberProvider.lookUp());
    }
}
