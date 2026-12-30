import type {CreateBorrowingDTO} from "../../../dto/borrowing/create-borrowing-dto.ts";
import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceState} from "../../../dto/piece/piece-state.ts";
import {requireAccessToken} from "../../auth/require-access-token.ts";
import {PieceDetailsSubject} from "../../alert/piece/piece-details-subject.ts";
import {DetailsObserver} from "../../alert/details/details-observer.ts";
import {BorrowingReserveSubject} from "../../alert/borrowing/borrowing-reserve-subject.ts";
import {SaveObserver} from "../../alert/save/save-observer.ts";
import {InputValidSubject} from "../../alert/input/input-valid-subject.ts";
import {InputValidObserver} from "../../alert/input/input-valid-observer.ts";

const borrowingForm = document.querySelector<HTMLFormElement>("#borrowing-form");
const borrowingFields = document.querySelector<HTMLFieldSetElement>("#borrowing-fields");
const titleInput = document.querySelector<HTMLInputElement>("#borrowing-title-input");
const pieceIdInput = document.querySelector<HTMLInputElement>("#borrowing-piece-id-input");
const startDateInput = document.querySelector<HTMLInputElement>("#borrowing-start-date-input");
const endDateInput = document.querySelector<HTMLInputElement>("#borrowing-end-date-input");

const successAlert = document.querySelector<HTMLDivElement>("#borrowing-success-alert");
const errorAlert = document.querySelector<HTMLDivElement>("#borrowing-danger-alert");
const errorMessage = document.querySelector<HTMLSpanElement>("#borrowing-danger-alert span");

function createBorrowingDTO(pieceId: number, startDateInput: HTMLInputElement, endDateInput: HTMLInputElement): CreateBorrowingDTO {
    return {
        pieceId: pieceId,
        userId: null,
        startDate: startDateInput.value,
        endDate: endDateInput.value
    };
}

/** Loads the selected copy and enables the reservation form only if the copy is in good condition. */
export async function init(): Promise<void> {
    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken) {
        return;
    }

    if (!borrowingForm || !borrowingFields || !titleInput || !pieceIdInput || !startDateInput || !endDateInput ||
        !successAlert || !errorAlert || !errorMessage) {
        return;
    }

    const pieceId: number = Number(new URLSearchParams(window.location.search).get("id") ?? 0);

    const detailsSubject = new PieceDetailsSubject(accessToken);
    detailsSubject.attach(new DetailsObserver<PieceDTO | undefined>((piece) => {
        if (piece) {
            titleInput.value = piece.titleName ?? "Brak tytułu";
            pieceIdInput.value = piece.pieceId.toString();
        }
    }));

    const piece: PieceDTO | undefined = Number.isInteger(pieceId) && pieceId > 0
        ? await detailsSubject.getDetailsElement(pieceId)
        : undefined;

    if (piece?.state !== PieceState.Good) {
        errorMessage.textContent = "Egzemplarz jest niedostępny. Wybierz inny egzemplarz z listy.";
        errorAlert.classList.remove("d-none");
        return;
    }
    borrowingFields.disabled = false;

    const reserveSubject: BorrowingReserveSubject = new BorrowingReserveSubject(accessToken);
    const reserveObserver: SaveObserver = new SaveObserver((wasReserved: Boolean) => {
        borrowingFields.disabled = wasReserved.valueOf();
        errorMessage.textContent = reserveSubject.errorMessage || "Nie udało się zarezerwować egzemplarza.";
        successAlert.classList.toggle("d-none", !wasReserved);
        errorAlert.classList.toggle("d-none", wasReserved.valueOf());
    });
    reserveSubject.attach(reserveObserver);

    const inputValidSubject: InputValidSubject = new InputValidSubject();
    const inputValidationObserver: InputValidObserver = new InputValidObserver((areInputsValid: Boolean) => {
        errorMessage.textContent = "Uzupełnij obie daty rezerwacji.";
        errorAlert.classList.toggle("d-none", areInputsValid.valueOf());
    });
    inputValidSubject.attach(inputValidationObserver);

    borrowingForm.onsubmit = async (event): Promise<void> => {
        event.preventDefault();
        const areInputsValid: boolean = inputValidSubject.areInputsValid([startDateInput, endDateInput]);
        if (!areInputsValid || borrowingFields.disabled) {
            return;
        }

        const borrowingDto: CreateBorrowingDTO = createBorrowingDTO(pieceId, startDateInput, endDateInput);
        borrowingFields.disabled = true;
        await reserveSubject.saveElement(borrowingDto);
    };
}
