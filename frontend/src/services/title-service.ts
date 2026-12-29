import axios, {type AxiosRequestConfig} from "axios";
import {config} from "../config/config.ts";
import type {TitleLookupDTO} from "../dto/title/title-lookup-dto.ts";
import type {TitleDTO} from "../dto/title/title-dto.ts";
import type {CreateTitleDTO} from "../dto/title/create-title-dto.ts";
import type {UpdateTitleDTO} from "../dto/title/update-title-dto.ts";

export interface TitleServiceInterface {
    Index(authorId?: Number, page?: Number, pageSize?: Number): Promise<TitleLookupDTO[]>

    Details(titleId: Number, accessToken: string): Promise<TitleDTO | undefined>

    Create(titleDto: CreateTitleDTO, accessToken: string): Promise<TitleDTO | undefined>

    Update(titleId: Number, titleDto: UpdateTitleDTO, accessToken: string): Promise<TitleDTO | undefined>

    Delete(titleId: Number, accessToken: string): Promise<boolean>
}

export class TitleService implements TitleServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/titles"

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
