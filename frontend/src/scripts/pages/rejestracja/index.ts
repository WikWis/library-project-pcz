import type {RegisterDTO} from "../../../dto/auth/register-dto.ts";
import {RegisterSubject} from "../../alert/auth/register-subject.ts";
import {SaveObserver} from "../../alert/save/save-observer.ts";
import {InputValidSubject} from "../../alert/input/input-valid-subject.ts";
import {InputValidObserver} from "../../alert/input/input-valid-observer.ts";

const registerForm: HTMLFormElement | null = document.querySelector<HTMLFormElement>("#register-form");
const emailInput: HTMLInputElement | null = document.querySelector<HTMLInputElement>("#register-email-input");
const passwordInput: HTMLInputElement | null = document.querySelector<HTMLInputElement>("#register-password-input");
const confirmPasswordInput: HTMLInputElement | null = document.querySelector<HTMLInputElement>("#register-confirm-password-input");

const successAlert: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#register-success-alert");
const errorAlert: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#register-danger-alert");

function createRegisterDTO(emailInput: HTMLInputElement, passwordInput: HTMLInputElement): RegisterDTO {
    return {
        email: emailInput.value.trim(),
        password: passwordInput.value
    };
}

/** Sets up the registration form to check that passwords match before creating a reader account. */
export async function init(): Promise<void> {

    if (registerForm === null || emailInput === null || passwordInput === null || confirmPasswordInput === null || successAlert === null || errorAlert === null) {
        throw new Error("Not every element is present!");
    }

    const registerSubject: RegisterSubject = new RegisterSubject();
    const registerObserver: SaveObserver = new SaveObserver((wasRegistered: Boolean) => {
        if (wasRegistered) {
            registerForm.reset();
            registerForm.classList.remove("was-validated");
        }
        successAlert.classList.toggle("d-none", !wasRegistered);
        errorAlert.classList.toggle("d-none", wasRegistered.valueOf());
    });
    registerSubject.attach(registerObserver);

    const inputValidSubject: InputValidSubject = new InputValidSubject();
    const inputValidationObserver: InputValidObserver = new InputValidObserver((areInputsValid: Boolean) => {
        successAlert.classList.add("d-none");
        errorAlert.classList.toggle("d-none", areInputsValid.valueOf());
    });
    inputValidSubject.attach(inputValidationObserver);

    registerForm.onsubmit = async (event): Promise<void> => {
        event.preventDefault();
        confirmPasswordInput.setCustomValidity(passwordInput.value === confirmPasswordInput.value ? "" : "Hasła muszą być takie same.");
        registerForm.classList.add("was-validated");

        const areInputsValid: boolean = inputValidSubject.areInputsValid([emailInput, passwordInput, confirmPasswordInput]);

        if (!areInputsValid || !registerForm.checkValidity()) {
            return;
        }

        const registerDto: RegisterDTO = createRegisterDTO(emailInput, passwordInput);
        await registerSubject.saveElement(registerDto);
    };
}
