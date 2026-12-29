import axios, {type AxiosRequestConfig} from "axios";
import {config} from "../config/config.ts";
import type {PublisherLookupDTO} from "../dto/publisher/publisher-lookup-dto.ts";
import type {PublisherDTO} from "../dto/publisher/publisher-dto.ts";
import type {CreatePublisherDTO} from "../dto/publisher/create-publisher-dto.ts";
import type {UpdatePublisherDTO} from "../dto/publisher/update-publisher-dto.ts";

/** Operations for managing publishers in the catalog. */
export interface PublisherServiceInterface {
    /** Lists publishers by page. */
    Index(page?: Number, pageSize?: Number): Promise<PublisherLookupDTO[]>

    /** Gets a publisher and its titles. */
    Details(publisherId: Number): Promise<PublisherDTO | undefined>

    /** Adds a publisher to the catalog. */
    Create(publisherDto: CreatePublisherDTO, accessToken: string): Promise<PublisherDTO | undefined>

    /** Changes a publisher's name. */
    Update(publisherId: Number, publisherDto: UpdatePublisherDTO, accessToken: string): Promise<PublisherDTO | undefined>

    /** Removes a publisher from the catalog. */
    Delete(publisherId: Number, accessToken: string): Promise<boolean>
}

/** Sends publisher requests to the library API. */
export class PublisherService implements PublisherServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/publishers"

    /** Gets a page of publishers. Page numbers start at zero. */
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

    /** Returns the publisher and its titles, or `undefined` if the publisher was not found. */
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

    /** Returns the new publisher, or `undefined` if the API rejects the request. */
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

    /** Returns the updated publisher, or `undefined` if the API rejects the changes. */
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

    /** Returns `true` if the API confirms that the publisher was deleted. */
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
