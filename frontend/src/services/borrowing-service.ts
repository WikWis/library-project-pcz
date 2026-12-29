import {BorrowingStatus} from "../dto/borrowing/borrowing-status.ts";
import type {BorrowingDTO} from "../dto/borrowing/borrowing-dto.ts";
import type {CreateBorrowingDTO} from "../dto/borrowing/create-borrowing-dto.ts";
import {config} from "../config/config.ts";
import axios, {type AxiosRequestConfig} from "axios";

export interface BorrowingServiceInterface {
    Index(status?: BorrowingStatus, userId?: string, page?: Number, pageSize?: Number): Promise<BorrowingDTO[]>

    Details(borrowingId: Number): Promise<BorrowingDTO | undefined>

    Reserve(createBorrowingDto: CreateBorrowingDTO, accessToken: string): Promise<BorrowingDTO | string>

    Cancel(borrowingId: Number, accessToken: string): Promise<boolean | string>

    Confirm(borrowingId: Number, accessToken: string): Promise<BorrowingDTO | string>

    Borrow(createBorrowingDto: CreateBorrowingDTO, accessToken: string): Promise<BorrowingDTO | string>

    Return(borrowingId: Number, accessToken: string): Promise<BorrowingDTO | string>

    Delete(borrowingId: Number, accessToken: string): Promise<boolean | string>
}

export class BorrowingService implements BorrowingServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/borrowings"

    async Index(status?: BorrowingStatus, userId?: string, page?: Number, pageSize?: Number): Promise<BorrowingDTO[]> {
        const config: AxiosRequestConfig = {
            params: {
                status: status ?? null,
                userId: userId ?? null,
                page: page ?? null,
                pageSize: pageSize ?? null,
            },
            validateStatus: (status) => status >= 200 && status <= 500,
        }

        const response = await axios.get<BorrowingDTO[]>(BorrowingService.endpoint, config);

        if (response.status !== 200) {
            return [];
        }

        return response.data;
    }

    async Details(borrowingId: Number): Promise<BorrowingDTO | undefined> {
        const statuses = [BorrowingStatus.Reserved, BorrowingStatus.Borrowed, BorrowingStatus.Returned];
        const pageSize = 100;

        for (const status of statuses) {
            let page = 0;
            let batch: BorrowingDTO[];
            do {
                batch = await this.Index(status, undefined, page, pageSize);
                const borrowing: BorrowingDTO | undefined = batch.find(item => item.borrowingId === borrowingId.valueOf());
                if (borrowing) {
                    return borrowing;
                }
                page++;
            } while (batch.length === pageSize);
        }

        return undefined;
    }

    async Reserve(createBorrowingDto: CreateBorrowingDTO, accessToken: string): Promise<BorrowingDTO | string> {

        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status <= 500,
        }

        const response = await axios.post<BorrowingDTO | string>(
            BorrowingService.endpoint + "/reserve",
            createBorrowingDto,
            config
        )

        if (response.status === 500) {
            return "Wystąpił błąd serwera. Spróbuj ponownie później."
        }

        if (response.status === 409) {
            return response.data as string;
        }

        if (response.status !== 200) {
            return "Nie udało się zarezerwować egzemplarza."
        }

        return response.data as BorrowingDTO;
    }

    async Cancel(borrowingId: Number, accessToken: string): Promise<boolean | string> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status <= 500,
        }

        const response = await axios.delete<boolean | string>(
            BorrowingService.endpoint + `/cancel/${borrowingId}`,
            config
        )

        if (response.status === 500) {
            return "Wystąpił błąd serwera. Spróbuj ponownie później."
        }

        if (response.status === 404) {
            return false
        }

        if (response.status === 409) {
            return response.data as string
        }

        if (response.status !== 204) {
            return "Nie udało się anulować rezerwacji.";
        }

        return true;
    }

    async Confirm(borrowingId: Number, accessToken: string): Promise<BorrowingDTO | string> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status <= 500,
        }

        const response = await axios.patch<BorrowingDTO | string>(
            BorrowingService.endpoint + `/confirm/${borrowingId}`,
            null,
            config
        )

        if (response.status === 409) {
            return response.data as string;
        }

        if (response.status !== 200) {
            return "Nie udało się potwierdzić rezerwacji."
        }

        return response.data as BorrowingDTO;
    }

    async Borrow(createBorrowingDto: CreateBorrowingDTO, accessToken: string): Promise<BorrowingDTO | string> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status <= 500,
        }

        const response = await axios.post<BorrowingDTO | string>(
            BorrowingService.endpoint + "/borrow",
            createBorrowingDto,
            config
        )

        if (response.status === 500) {
            return "Wystąpił błąd serwera. Spróbuj ponownie później.";
        }

        if (response.status === 409) {
            return response.data as string;
        }

        if (response.status !== 200) {
            return "Nie udało się wypożyczyć egzemplarza.";
        }

        return response.data as BorrowingDTO;
    }

    async Return(borrowingId: Number, accessToken: string): Promise<BorrowingDTO | string> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status <= 500,
        }

        const response = await axios.patch<BorrowingDTO | string>(
            BorrowingService.endpoint + `/return/${borrowingId}`,
            null,
            config
        )

        if (response.status === 409) {
            return response.data as string;
        }

        if (response.status !== 200) {
            return "Nie udało się zarejestrować zwrotu egzemplarza."
        }

        return response.data as BorrowingDTO;
    }

    async Delete(borrowingId: Number, accessToken: string): Promise<boolean | string> {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            validateStatus: (status) => status >= 200 && status <= 500,
        }

        const response = await axios.delete<boolean | string>(
            BorrowingService.endpoint + `/${borrowingId}`,
            config
        )

        if (response.status === 500) {
            return "Wystąpił błąd serwera. Spróbuj ponownie później."
        }

        if (response.status === 404) {
            return false
        }

        if (response.status === 409) {
            return response.data as string
        }

        if (response.status !== 204) {
            return "Nie udało się usunąć wpisu z historii wypożyczeń.";
        }

        return true;
    }

}
