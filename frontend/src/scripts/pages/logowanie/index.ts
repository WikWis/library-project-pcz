import type {LoginDTO} from "../../../dto/auth/login-dto.ts";
import {LoginSubject} from "../../alert/auth/login-subject.ts";
import {SaveObserver} from "../../alert/save/save-observer.ts";
import {InputValidSubject} from "../../alert/input/input-valid-subject.ts";
import {InputValidObserver} from "../../alert/input/input-valid-observer.ts";

const emailInput: HTMLInputElement | null = document.querySelector<HTMLInputElement>("#login-email-input");
const passwordInput: HTMLInputElement | null = document.querySelector<HTMLInputElement>("#login-password-input");
const loginButton: HTMLButtonElement | null = document.querySelector<HTMLButtonElement>("#submit-login-button");

const successAlert: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#login-success-alert");
const errorAlert: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#login-danger-alert");

function createLoginDTO(emailInput: HTMLInputElement, passwordInput: HTMLInputElement): LoginDTO {
    return {
        email: emailInput.value.trim(),
        password: passwordInput.value
    } as LoginDTO;
}

export async function init(): Promise<void> {

    if (emailInput === null || passwordInput === null || loginButton === null || successAlert === null || errorAlert === null) {
        throw new Error("Not every element is present!");
    }

    const loginSubject: LoginSubject = new LoginSubject();
    const loginObserver: SaveObserver = new SaveObserver((wasLoggedIn: Boolean) => {
        if (wasLoggedIn) {
            passwordInput.value = "";
        }
        successAlert.classList.toggle("d-none", !wasLoggedIn);
        errorAlert.classList.toggle("d-none", wasLoggedIn.valueOf());
    });
    loginSubject.attach(loginObserver);

    const inputValidSubject: InputValidSubject = new InputValidSubject();
    const inputValidationObserver: InputValidObserver = new InputValidObserver((areInputsValid: Boolean) => {
        if (!areInputsValid) {
            successAlert.classList.add("d-none");
            errorAlert.classList.remove("d-none");
        }
    });
    inputValidSubject.attach(inputValidationObserver);

    loginButton.onclick = async (): Promise<void> => {
        const areInputsValid: boolean = inputValidSubject.areInputsValid([emailInput, passwordInput]);

        if (!areInputsValid) {
            return;
        }

        const loginDto: LoginDTO = createLoginDTO(emailInput, passwordInput);
        let isLoggedIn: boolean = await loginSubject.saveElement(loginDto);

        if (isLoggedIn) {
            console.log(loginSubject.getAccessToken())
        }


    };
}
