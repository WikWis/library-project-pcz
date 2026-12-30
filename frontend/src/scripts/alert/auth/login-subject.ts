import type {AuthResponseDTO} from "../../../dto/auth/auth-response-dto.ts";
import type {LoginDTO} from "../../../dto/auth/login-dto.ts";
import {AuthService, type AuthServiceInterface} from "../../../services/auth-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

/** Handles login and keeps the latest authentication response. */
export class LoginSubject extends SaveSubject<LoginDTO> {

    private response: AuthResponseDTO | undefined = undefined;

    /** Submits the credentials and tells observers whether login succeeded. */
    async saveElement(element: LoginDTO): Promise<boolean> {
        const authService: AuthServiceInterface = new AuthService();
        const response: AuthResponseDTO | undefined = await authService.Login(element);
        this.response = response;

        this._isCreated = response !== undefined;

        this.notify();
        return this._isCreated;
    }

    /** Returns the token from the latest login attempt, or `undefined` if unavailable. */
    getAccessToken(): string | undefined {
        return this.response?.token
    }

}
