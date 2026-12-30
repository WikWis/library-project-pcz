import type {Observer} from "../observer.ts";

/** Handles the result of a request for record details. */
export class DetailsObserver<T> implements Observer<T> {

    private readonly whenElementGotten: (element: T) => void;

    /** Sets the callback to run when the request finishes. */
    constructor(whenElementGotten: (element: T) => void) {
        this.whenElementGotten = whenElementGotten;
    }

    /** Passes the value received from the subject to the callback. */
    update(element: T): void {
        this.whenElementGotten(element);
    }
}