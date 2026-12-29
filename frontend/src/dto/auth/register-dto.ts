/** Credentials submitted to create a reader account. */
export interface RegisterDTO {
    /** Email address used to sign in to the new account. */
    email: string;
    /** Password for the new account. The API requires at least eight characters. */
    password: string;
}
