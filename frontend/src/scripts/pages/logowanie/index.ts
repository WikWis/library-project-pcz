import type {LoginDTO} from "../../../dto/auth/login-dto.ts";
import {AccessTokenStorage, type AccessTokenStorageInterface} from "../../../storage/access-token-storage.ts";
import {LoginSubject} from "../../alert/auth/login-subject.ts";
import {SaveObserver} from "../../alert/save/save-observer.ts";
import {InputValidSubject} from "../../alert/input/input-valid-subject.ts";
import {InputValidObserver} from "../../alert/input/input-valid-observer.ts";
import {updateUserData} from "../update-website-for/update-user-data.ts";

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

/** Sets up login validation and updates the saved token and user menu after the API responds. */
export async function init(): Promise<void> {

    if (emailInput === null || passwordInput === null || loginButton === null || successAlert === null || errorAlert === null) {
        throw new Error("Not every element is present!");
    }

    const accessTokenStorage: AccessTokenStorageInterface = new AccessTokenStorage();
    const loginSubject: LoginSubject = new LoginSubject();
    const loginObserver: SaveObserver = new SaveObserver((wasLoggedIn: Boolean) => {
        const accessToken: string | undefined = loginSubject.getAccessToken();
        if (wasLoggedIn && accessToken) {
            accessTokenStorage.setAccessToken(accessToken);
        } else {
            accessTokenStorage.removeAccessToken()
        }
        updateUserData();
        passwordInput.value = "";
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
        await loginSubject.saveElement(loginDto);
    };
}
