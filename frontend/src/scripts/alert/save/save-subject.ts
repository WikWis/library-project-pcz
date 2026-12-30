import type {Observer} from "../observer.ts";
import type {Subject} from "../subject.ts";

/** Base class for submitting form data and reporting success or failure. */
export abstract class SaveSubject<T> implements Subject<Boolean> {

    /** Result of the last submission. */
    protected _isCreated: boolean = false;

    private observers: Observer<Boolean>[] = [];

    /** Returns `true` if the last submission succeeded. */
    get isCreated(): boolean {
        return this._isCreated;
    }

    /** Registers an observer once to receive submission results. */
    attach(observer: Observer<Boolean>): void {
        if (this.observers.includes(observer)) {
            return;
        }

        this.observers.push(observer);
    }

    /** Stops sending submission results to an observer. */
    detach(observer: Observer<Boolean>): void {
        const observerIndex = this.observers.indexOf(observer);
        if (observerIndex === -1) {
            return;
        }

        this.observers.splice(observerIndex, 1);
    }

    /** Tells each observer whether the submission succeeded. */
    notify(): void {
        for (const observer of this.observers) {
            observer.update(this.isCreated);
        }
    }

    /** Submits the data, notifies observers and returns whether the operation succeeded. */
    abstract saveElement(element: T): Promise<boolean>;

}