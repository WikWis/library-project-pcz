/** Tracks the current page number. */
export interface PageNumberInterface {
    /** Advances one page and returns its number. */
    provideNext(): Number

    /** Moves back one page and returns its number. */
    providePrevious(): Number

    /** Returns the current page number without changing it. */
    lookUp(): Number
}

/** Keeps track of the current page, starting at zero. */
export class PageNumberProvider implements PageNumberInterface {

    private counter: Number = 0;

    /** Increments the page number and returns the new value. */
    public provideNext(): Number {
        this.counter = this.counter.valueOf() + 1;
        return this.counter
    }

    /** Decrements the page number without going below zero. */
    public providePrevious(): Number {
        this.counter = this.counter.valueOf() - 1;

        if (this.counter.valueOf() < 0) {
            this.counter = 0;
            return 0;
        }

        return this.counter
    }

    /** Reads the current page number. */
    public lookUp() {
        return this.counter;
    }


}