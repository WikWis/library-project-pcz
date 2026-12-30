import {checkUserRole, requireAccessToken} from "../../auth/require-access-token.ts";
import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import type {UpdatePieceDTO} from "../../../dto/piece/update-piece-dto.ts";

import {DetailsObserver} from "../../alert/details/details-observer.ts";
import {PieceDetailsSubject} from "../../alert/piece/piece-details-subject.ts";
import {SaveObserver} from "../../alert/save/save-observer.ts";
import {PieceUpdateSubject} from "../../alert/piece/piece-update-subject.ts";

// DOM elements
interface PieceFormElements {
    titleInput: HTMLInputElement;
    pieceIdInput: HTMLInputElement;
    stateInput: HTMLSelectElement;
    submitButton: HTMLButtonElement;
    successAlert: HTMLDivElement;
    errorAlert: HTMLDivElement;
    accessAlert: HTMLDivElement;
    notFoundMessage: HTMLDivElement;
    content: HTMLDivElement;
}

function getFormElements(): PieceFormElements {
    const elements = {
        titleInput: document.querySelector<HTMLInputElement>("#piece-title-input"),
        pieceIdInput: document.querySelector<HTMLInputElement>("#piece-id-input"),
        stateInput: document.querySelector<HTMLSelectElement>("#piece-state-input"),
        submitButton: document.querySelector<HTMLButtonElement>("#submit-piece-button"),
        successAlert: document.querySelector<HTMLDivElement>("#piece-success-alert"),
        errorAlert: document.querySelector<HTMLDivElement>("#piece-danger-alert"),
        accessAlert: document.querySelector<HTMLDivElement>("#piece-access-alert"),
        notFoundMessage: document.querySelector<HTMLDivElement>("#not-found-message"),
        content: document.querySelector<HTMLDivElement>("#content"),
    };

    if (Object.values(elements).some(element => element === null)) {
        throw new Error("Not every element is present!");
    }

    return elements as PieceFormElements;
}

// DTO creation
function createPieceDTO(id: number, elements: PieceFormElements): UpdatePieceDTO {
    return {
        pieceId: id,
        state: Number.parseInt(elements.stateInput.value, 10),
    };
}

// Visibility management
function showNotFoundMessage(elements: PieceFormElements): void {
    elements.notFoundMessage.hidden = false;
    elements.content.hidden = true;
}

function showPieceContent(elements: PieceFormElements): void {
    elements.notFoundMessage.hidden = true;
    elements.content.hidden = false;
}

// Subject and Observer configuration
function setupDetailsObserver(elements: PieceFormElements, accessToken: string): PieceDetailsSubject {
    const subject = new PieceDetailsSubject(accessToken);

    const observer = new DetailsObserver<PieceDTO | undefined>((piece) => {
        if (!piece) {
            showNotFoundMessage(elements);
            return;
        }

        elements.titleInput.value = piece.titleName ?? "Brak tytułu";
        elements.pieceIdInput.value = piece.pieceId.toString();
        elements.stateInput.value = piece.state.toString();
        showPieceContent(elements);
    });

    subject.attach(observer);

    return subject;
}

function setupUpdateObserver(elements: PieceFormElements, accessToken: string): PieceUpdateSubject {
    const subject = new PieceUpdateSubject(accessToken);

    const observer = new SaveObserver((wasPieceSaved: Boolean) => {
        elements.successAlert.classList.toggle("d-none", !wasPieceSaved);
        elements.errorAlert.classList.toggle("d-none", wasPieceSaved.valueOf());
    });

    subject.attach(observer);

    return subject;
}

// Form submission
function setupSubmitButton(id: number, elements: PieceFormElements, updateSubject: PieceUpdateSubject): void {
    elements.submitButton.onclick = async (): Promise<void> => {
        if (!elements.stateInput.reportValidity()) {
            return;
        }

        await updateSubject.saveElement(createPieceDTO(id, elements));
    };
}

/** Loads the selected copy and lets a librarian update its condition. */
export async function init(): Promise<void> {
    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken) {
        return;
    }

    const elements: PieceFormElements = getFormElements();
    if (!checkUserRole("librarian")) {
        elements.accessAlert.classList.remove("d-none");
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const pieceId: number = Number(params.get("id"));
    if (!Number.isInteger(pieceId) || pieceId <= 0) {
        showNotFoundMessage(elements);
        return;
    }

    const detailsSubject: PieceDetailsSubject = setupDetailsObserver(elements, accessToken);
    await detailsSubject.getDetailsElement(pieceId);
    if (!detailsSubject.gotElement) {
        return;
    }

    const updateSubject: PieceUpdateSubject = setupUpdateObserver(elements, accessToken);
    setupSubmitButton(pieceId, elements, updateSubject);
}
