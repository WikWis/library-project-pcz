import type {Observer} from "../observer.ts";
import type {Subject} from "../subject.ts";

/** Base class for loading details and sharing them with observers. */
export abstract class DetailsSubject<T> implements Subject<T | undefined> {

    /** Whether the last request returned a record. */
    protected _gotElement: Boolean = false;
    /** The most recent record, or `undefined` if none was found. */
    protected _element: T | undefined;

    private observers: Observer<T | undefined>[] = [];

    /** Returns `true` if the last request returned a record. */
    get gotElement(): Boolean {
        return this._gotElement;
    }

    /** Registers an observer once to receive record details. */
    attach(observer: Observer<T | undefined>): void {
        if (this.observers.includes(observer)) {
            return;
        }

        this.observers.push(observer);
    }

    /** Removes an observer from the list of recipients. */
    detach(observer: Observer<T | undefined>): void {
        const observerIndex = this.observers.indexOf(observer);
        if (observerIndex === -1) {
            return;
        }

        this.observers.splice(observerIndex, 1);
    }

    /** Sends the loaded record or `undefined` to each observer. */
    notify(): void {
        for (const observer of this.observers) {
            observer.update(this._element);
        }
    }

    /** Loads a record by ID and notifies observers of the result. */
    abstract getDetailsElement(id: number): Promise<T | undefined>;

}