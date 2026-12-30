import type {Observer} from "../observer.ts";
import type {Subject} from "../subject.ts";

/** Checks form inputs for blank values and reports the result to observers. */
export class InputValidSubject implements Subject<Boolean> {

    private _areValid: boolean = false;

    private observers: Observer<Boolean>[] = [];

    /** Returns `true` if all inputs passed the last check. */
    get areValid(): boolean {
        return this._areValid;
    }

    /** Registers an observer once to receive validation results. */
    attach(observer: Observer<Boolean>): void {
        if (this.observers.includes(observer)) {
            return;
        }

        this.observers.push(observer);
    }

    /** Stops sending validation results to an observer. */
    detach(observer: Observer<Boolean>): void {
        const observerIndex = this.observers.indexOf(observer);

        if (observerIndex === -1) {
            return;
        }

        this.observers.splice(observerIndex, 1);
    }

    /** Sends the latest validation result to each observer. */
    notify(): void {
        for (const observer of this.observers) {
            observer.update(this._areValid);
        }
    }

    /** Marks blank inputs as invalid and returns `true` if every input has a value after trimming. */
    areInputsValid(inputs: HTMLInputElement[]): boolean {
        inputs.forEach(input => {
            input.classList.toggle(
                "is-invalid",
                input.value.trim().length === 0
            );
        });

        this._areValid = inputs.map(input => input.value.trim().length !== 0)
            .reduce((previousValue, currentValue) => previousValue && currentValue)

        this.notify();

        return this._areValid;
    }

}