import type {PieceLookupDTO} from "../dto/piece/piece-lookup-dto.ts";
import {config} from "../config/config.ts";
import axios, {type AxiosRequestConfig} from "axios";
import type {PieceDTO} from "../dto/piece/piece-dto.ts";
import type {UpdatePieceDTO} from "../dto/piece/update-piece-dto.ts";
import type {CreatePieceDTO} from "../dto/piece/create-piece-dto.ts";

/** Operations for managing physical copies of catalog titles. */
export interface PieceServiceInterface {
    /** Lists copies, optionally filtered by title. */
    Index(accessToken: string, titleId?: Number, page?: Number, pageSize?: Number): Promise<PieceLookupDTO[]>

    /** Gets a copy and its borrowing history. */
    Details(pieceId: Number, accessToken: string): Promise<PieceDTO | undefined>

    /** Adds a physical copy of an existing title. */
    Create(titleId: Number, pieceDto: CreatePieceDTO, accessToken: string): Promise<PieceDTO | undefined>

    /** Changes the state of a copy. */
    Update(pieceId: Number, pieceDto: UpdatePieceDTO, accessToken: string): Promise<PieceDTO | undefined>

    /** Removes a copy from the inventory. */
    Delete(pieceId: Number, accessToken: string): Promise<boolean>
}

/** Sends requests about physical copies to the library API. */
export class PieceService implements PieceServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/pieces"

    /** Returns a page of copies or an empty list if access is denied. */
    async Index(accessToken: string, titleId?: Number, page?: Number, pageSize?: Number): Promise<PieceLookupDTO[]> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status === 200 || status === 401 || status === 403,
            params: {
                titleId: titleId ?? null,
                page: page ?? null,
                pageSize: pageSize ?? null
            }
        }

        const response = await axios.get<PieceLookupDTO[]>(PieceService.endpoint, config);
        return response.status === 200 ? response.data : [];
    }

    /** Returns the copy and its history, or `undefined` if the API rejects the request. */
    async Details(pieceId: Number, accessToken: string): Promise<PieceDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.get<PieceDTO>(
            PieceService.endpoint + `/${pieceId}`,
            config
        );

        if (response.status !== 200) {
            return undefined;
        }

        return response.data;
    }

    /** Creates a copy for the given `titleId`, which takes priority over the ID in the request body. */
    async Create(titleId: Number, pieceDto: CreatePieceDTO, accessToken: string): Promise<PieceDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
            params: {
                titleId: titleId,
            }
        }

        const response = await axios.post<PieceDTO>(
            PieceService.endpoint,
            pieceDto,
            config
        );

        if (response.status !== 201) {
            return undefined;
        }

        return response.data;
    }

    /** Returns the updated copy, or `undefined` if the API rejects the changes. */
    async Update(pieceId: Number, pieceDto: UpdatePieceDTO, accessToken: string): Promise<PieceDTO | undefined> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.put<PieceDTO>(
            PieceService.endpoint + `/${pieceId}`,
            pieceDto,
            config
        );

        if (response.status !== 200) {
            return undefined;
        }

        return response.data;
    }

    /** Returns `true` if the API confirms that the copy was deleted. */
    async Delete(pieceId: Number, accessToken: string): Promise<boolean> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status < 500,
        }

        const response = await axios.delete(
            PieceService.endpoint + `/${pieceId}`,
            config
        );

        return response.status === 204;
    }
}
