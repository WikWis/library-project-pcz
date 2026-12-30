/** Defines how to display one page of items. */
export interface PageRendererInterface<T> {
    /** Returns the HTML for the supplied items. */
    render(data: T[]): string;
}