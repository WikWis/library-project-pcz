/** Session details returned after a successful login. */
export interface AuthResponseDTO {
    /** JWT sent as a bearer token in the `Authorization` header of authenticated requests. */
    token: string;
    /** Email address of the authenticated user. */
    email: string;
    /** Roles assigned to the user, such as `reader` or `librarian`. */
    roles: string[];
}
