/** Credentials submitted to sign in to an existing account. */
export interface LoginDTO {
    /** Email address registered with the account. */
    email: string;
    /** Password for the account. */
    password: string;
}
