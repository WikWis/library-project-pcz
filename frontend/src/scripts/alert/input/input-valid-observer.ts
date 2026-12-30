import type {Observer} from "../observer.ts";

/** Handles the result of an input validation check. */
export class InputValidObserver implements Observer<Boolean> {

    private readonly action: (areValid: Boolean) => void;

    /** Sets the callback to run after validation. */
    constructor(action: (areValid: Boolean) => void) {
        this.action = action;
    }

    /** Tells the callback whether all inputs passed the check. */
    update(areValid: Boolean): void {
        this.action(areValid);
    }
}