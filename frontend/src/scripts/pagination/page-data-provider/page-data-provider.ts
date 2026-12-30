/** Provides items for one page of a list. */
export interface PageDataProviderInterface<T> {
    /** Loads the items for the requested page, starting at page zero. */
    providePage(pageNumber: Number): Promise<T[]>;

    /** Returns the number of items on the requested page. */
    getPageItemCount(pageNumber: Number): Promise<Number>;
}