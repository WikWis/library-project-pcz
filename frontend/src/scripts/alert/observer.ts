/** Receives updates from a subject. */
export interface Observer<T> {
    /** Handles the value sent by the subject. */
    update(subject: T): void;
}