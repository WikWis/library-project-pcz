import type {Observer} from "../observer.ts";

/** Handles the result of a form submission. */
export class SaveObserver implements Observer<Boolean> {

    private readonly onObjectCreated: (success: Boolean) => void;

    /** Sets the callback to run after a submission. */
    constructor(onObjectCreated: (success: Boolean) => void) {
        this.onObjectCreated = onObjectCreated;
    }

    /** Passes the success or failure of the submission to the callback. */
    update(success: boolean): void {
        this.onObjectCreated(success);
    }
}