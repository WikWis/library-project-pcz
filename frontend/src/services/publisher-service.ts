import axios, {type AxiosRequestConfig} from "axios";
import {config} from "../config/config.ts";
import type {PublisherLookupDTO} from "../dto/publisher/publisher-lookup-dto.ts";
import type {PublisherDTO} from "../dto/publisher/publisher-dto.ts";
import type {CreatePublisherDTO} from "../dto/publisher/create-publisher-dto.ts";
import type {UpdatePublisherDTO} from "../dto/publisher/update-publisher-dto.ts";

export interface PublisherServiceInterface {
    Index(page?: Number, pageSize?: Number): Promise<PublisherLookupDTO[]>

    Details(publisherId: Number): Promise<PublisherDTO | undefined>

    Create(publisherDto: CreatePublisherDTO, accessToken: string): Promise<PublisherDTO | undefined>

    Update(publisherId: Number, publisherDto: UpdatePublisherDTO, accessToken: string): Promise<PublisherDTO | undefined>

    Delete(publisherId: Number, accessToken: string): Promise<boolean>
}

export class PublisherService implements PublisherServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/publishers"

    async Index(page?: Number, pageSize?: Number): Promise<PublisherLookupDTO[]> {
        const config: AxiosRequestConfig = {
            params: {
                page: page ?? null,
                pageSize: pageSize ?? null
            }
        }

        const response = await axios.get<PublisherLookupDTO[]>(PublisherService.endpoint, config);
        return response.data;
    }

    async Details(publisherId: Number): Promise<PublisherDTO | undefined> {
        const config: AxiosRequestConfig = {
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.get<PublisherDTO>(
            PublisherService.endpoint + `/${publisherId}`,
            config
        );

        if (response.status == 404) {
            return undefined;
        }

        return response.data;
    }

    async Create(publisherDto: CreatePublisherDTO, accessToken: string): Promise<PublisherDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.post<PublisherDTO>(
            PublisherService.endpoint,
            publisherDto,
            config
        );

        if (response.status !== 201) {
            return undefined;
        }

        return response.data;
    }

    async Update(publisherId: Number, publisherDto: UpdatePublisherDTO, accessToken: string): Promise<PublisherDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.put<PublisherDTO>(
            PublisherService.endpoint + `/${publisherId}`,
            publisherDto,
            config
        );

        if (response.status !== 200) {
            return undefined;
        }

        return response.data;
    }

    async Delete(publisherId: Number, accessToken: string): Promise<boolean> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.delete(
            PublisherService.endpoint + `/${publisherId}`,
            config
        );

        return response.status === 204;
    }
}
