import type {RegisterDTO} from "../../../dto/auth/register-dto.ts";
import {AuthService, type AuthServiceInterface} from "../../../services/auth-service.ts";
import {SaveSubject} from "../save/save-subject.ts";

/** Handles registration of new reader accounts. */
export class RegisterSubject extends SaveSubject<RegisterDTO> {

    /** Submits the registration form and tells observers whether the account was created. */
    async saveElement(element: RegisterDTO): Promise<boolean> {
        const authService: AuthServiceInterface = new AuthService();
        this._isCreated = await authService.Register(element);

        this.notify();
        return this._isCreated;
    }
}
