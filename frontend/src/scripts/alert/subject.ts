import type {Observer} from "./observer.ts";

/** Sends updates to registered observers. */
export interface Subject<T> {
    /** Registers an observer for updates. */
    attach(observer: Observer<T>): void;

    /** Stops sending updates to an observer. */
    detach(observer: Observer<T>): void;

    /** Sends the current value to all registered observers. */
    notify(): void;
}