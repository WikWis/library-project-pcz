import axios, {type AxiosRequestConfig} from "axios";
import {config} from "../config/config.ts";
import type {RegisterDTO} from "../dto/auth/register-dto.ts";
import type {LoginDTO} from "../dto/auth/login-dto.ts";
import type {AuthResponseDTO} from "../dto/auth/auth-response-dto.ts";

/** Account registration and login. */
export interface AuthServiceInterface {
    /** Creates a reader account. */
    Register(registerDto: RegisterDTO): Promise<boolean>

    /** Signs in with an email address and password. */
    Login(loginDto: LoginDTO): Promise<AuthResponseDTO | undefined>
}

/** Sends registration and login requests to the library API. */
export class AuthService implements AuthServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/auth"

    /** Returns `true` if the account was created and `false` if the API rejected the registration. */
    async Register(registerDto: RegisterDTO): Promise<boolean> {
        const config: AxiosRequestConfig = {
            validateStatus: (status) => status === 201 || status === 400,
        }

        const response = await axios.post(
            AuthService.endpoint + "/register",
            registerDto,
            config
        );

        return response.status === 201;
    }

    /** Returns the token, email and roles, or `undefined` if the API rejects the login. */
    async Login(loginDto: LoginDTO): Promise<AuthResponseDTO | undefined> {
        const config: AxiosRequestConfig = {
            validateStatus: (status) => status === 200 || status === 400 || status === 401 || status === 403,
        }

        const response = await axios.post<AuthResponseDTO>(
            AuthService.endpoint + "/login",
            loginDto,
            config
        );

        if (response.status !== 200) {
            return undefined;
        }

        return response.data;
    }
}
