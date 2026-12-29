import type {AuthorLookupDTO} from "../dto/author/author-lookup-dto.ts";
import axios, {type AxiosRequestConfig} from "axios";
import {config} from "../config/config.ts";
import type {AuthorDTO} from "../dto/author/author-dto.ts";
import type {CreateAuthorDTO} from "../dto/author/create-author-dto.ts";
import type {UpdateAuthorDTO} from "../dto/author/update-author-dto.ts";

/** Operations for managing authors in the catalog. */
export interface AuthorServiceInterface {
    /** Lists authors, optionally filtered by title. */
    Index(titleId?: Number, page?: Number, pageSize?: Number): Promise<AuthorLookupDTO[]>

    /** Gets an author and their titles. */
    Details(authorId: Number): Promise<AuthorDTO | undefined>

    /** Adds an author to the catalog. */
    Create(authorDto: CreateAuthorDTO, accessToken: string): Promise<AuthorDTO | undefined>

    /** Changes an author's name. */
    Update(authorId: Number, authorDto: UpdateAuthorDTO, accessToken: string): Promise<AuthorDTO | undefined>

    /** Removes an author from the catalog. */
    Delete(authorId: Number, accessToken: string): Promise<boolean>
}

/** Sends author requests to the library API. */
export class AuthorService implements AuthorServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/authors"

    /** Gets one page of authors. Use `titleId` to list the authors of a single title. */
    async Index(titleId?: Number, page?: Number, pageSize?: Number): Promise<AuthorLookupDTO[]> {

        const config: AxiosRequestConfig = {
            params: {
                titleId: titleId ?? null,
                page: page ?? null,
                pageSize: pageSize ?? null
            }
        }

        const response = await axios.get<AuthorLookupDTO[]>(AuthorService.endpoint, config);
        return response.data;
    }

    /** Returns the author and their titles, or `undefined` if the author was not found. */
    async Details(authorId: Number): Promise<AuthorDTO | undefined> {
        const config: AxiosRequestConfig = {
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.get<AuthorDTO>(
            AuthorService.endpoint + `/${authorId}`,
            config
        );

        if (response.status == 404) {
            return undefined;
        }

        return response.data;
    }

    /** Returns the new author, or `undefined` if the API rejects the request. */
    async Create(authorDto: CreateAuthorDTO, accessToken: string): Promise<AuthorDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.post<AuthorDTO>(
            AuthorService.endpoint,
            authorDto,
            config
        );

        if (response.status !== 201) {
            return undefined;
        }

        return response.data;
    }

    /** Returns the updated author, or `undefined` if the API rejects the changes. */
    async Update(authorId: Number, authorDto: UpdateAuthorDTO, accessToken: string): Promise<AuthorDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.put<AuthorDTO>(
            AuthorService.endpoint + `/${authorId}`,
            authorDto,
            config
        );

        if (response.status !== 200) {
            return undefined;
        }

        return response.data;
    }

    /** Returns `true` if the API confirms that the author was deleted. */
    async Delete(authorId: Number, accessToken: string): Promise<boolean> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.delete(
            AuthorService.endpoint + `/${authorId}`,
            config
        );

        return response.status === 204;
    }
}
