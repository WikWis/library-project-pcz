import axios, {type AxiosRequestConfig} from "axios";
import {config} from "../config/config.ts";
import type {TitleLookupDTO} from "../dto/title/title-lookup-dto.ts";
import type {TitleDTO} from "../dto/title/title-dto.ts";
import type {CreateTitleDTO} from "../dto/title/create-title-dto.ts";
import type {UpdateTitleDTO} from "../dto/title/update-title-dto.ts";

/** Operations for managing titles in the catalog. */
export interface TitleServiceInterface {
    /** Lists titles, optionally filtered by author. */
    Index(authorId?: Number, page?: Number, pageSize?: Number): Promise<TitleLookupDTO[]>

    /** Gets a title with its authors and publisher. */
    Details(titleId: Number, accessToken: string): Promise<TitleDTO | undefined>

    /** Adds a title to the catalog. */
    Create(titleDto: CreateTitleDTO, accessToken: string): Promise<TitleDTO | undefined>

    /** Updates the publication details, authors and publisher of a title. */
    Update(titleId: Number, titleDto: UpdateTitleDTO, accessToken: string): Promise<TitleDTO | undefined>

    /** Removes a title from the catalog. */
    Delete(titleId: Number, accessToken: string): Promise<boolean>
}

/** Sends title requests to the library API. */
export class TitleService implements TitleServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/titles"

    /** Gets one page of titles. Use `authorId` to list titles by a single author. */
    async Index(authorId?: Number, page?: Number, pageSize?: Number): Promise<TitleLookupDTO[]> {

        const config: AxiosRequestConfig = {
            params: {
                authorId: authorId ?? null,
                page: page ?? null,
                pageSize: pageSize ?? null
            }
        }

        const response = await axios.get<TitleLookupDTO[]>(TitleService.endpoint, config);
        return response.data;
    }

    /** Returns the title details, or `undefined` if the API rejects the request. */
    async Details(titleId: Number, accessToken: string): Promise<TitleDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.get<TitleDTO>(
            TitleService.endpoint + `/${titleId}`,
            config
        );

        if (response.status !== 200) {
            return undefined;
        }

        return response.data;
    }

    /** Returns the new title, or `undefined` if the API rejects the request. */
    async Create(titleDto: CreateTitleDTO, accessToken: string): Promise<TitleDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.post<TitleDTO>(
            TitleService.endpoint,
            titleDto,
            config
        );

        if (response.status !== 201) {
            return undefined;
        }

        return response.data;
    }

    /** Returns the updated title, or `undefined` if the API rejects the changes. */
    async Update(titleId: Number, titleDto: UpdateTitleDTO, accessToken: string): Promise<TitleDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.put<TitleDTO>(
            TitleService.endpoint + `/${titleId}`,
            titleDto,
            config
        );

        if (response.status !== 200) {
            return undefined;
        }

        return response.data;
    }

    /** Returns `true` if the API confirms that the title was deleted. */
    async Delete(titleId: Number, accessToken: string): Promise<boolean> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.delete(
            TitleService.endpoint + `/${titleId}`,
            config
        );

        return response.status === 204;
    }
}
