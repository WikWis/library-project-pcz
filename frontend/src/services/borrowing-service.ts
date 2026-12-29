import {BorrowingStatus} from "../dto/borrowing/borrowing-status.ts";
import type {BorrowingDTO} from "../dto/borrowing/borrowing-dto.ts";
import type {CreateBorrowingDTO} from "../dto/borrowing/create-borrowing-dto.ts";
import {config} from "../config/config.ts";
import axios, {type AxiosRequestConfig} from "axios";

/** Operations for managing reservations, loans and returns. */
export interface BorrowingServiceInterface {
    /** Lists reservations and loans by status or reader. */
    Index(status?: BorrowingStatus, userId?: string, page?: Number, pageSize?: Number): Promise<BorrowingDTO[]>

    /** Finds a reservation or loan by ID. */
    Details(borrowingId: Number): Promise<BorrowingDTO | undefined>

    /** Reserves a copy for the signed-in reader. */
    Reserve(createBorrowingDto: CreateBorrowingDTO, accessToken: string): Promise<BorrowingDTO | string>

    /** Cancels the signed-in reader's reservation. */
    Cancel(borrowingId: Number, accessToken: string): Promise<boolean | string>

    /** Turns a reservation into a loan. */
    Confirm(borrowingId: Number, accessToken: string): Promise<BorrowingDTO | string>

    /** Checks out a copy without a prior reservation. */
    Borrow(createBorrowingDto: CreateBorrowingDTO, accessToken: string): Promise<BorrowingDTO | string>

    /** Records the return of a borrowed copy. */
    Return(borrowingId: Number, accessToken: string): Promise<BorrowingDTO | string>

    /** Removes a record from the borrowing history. */
    Delete(borrowingId: Number, accessToken: string): Promise<boolean | string>
}

/** Sends reservation and loan requests to the library API. */
export class BorrowingService implements BorrowingServiceInterface {

    private static endpoint: string = config.public.backendUrl + "/borrowings"

    /** Gets one page of records. If both filters are set, the API uses `status` and ignores `userId`. */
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

    /** Searches all statuses page by page and returns `undefined` if no record matches. */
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

    /** Returns the new reservation or an error message. */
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

    /** Returns `true` on cancellation, `false` if the reservation was not found, or an error message. */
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

    /** Returns the loan created from the reservation or an error message. */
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

    /** Returns the new loan for the selected reader or an error message. */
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

    /** Returns the loan with its return date or an error message. */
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

    /** Returns `true` on deletion, `false` if the record was not found, or an error message. */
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
