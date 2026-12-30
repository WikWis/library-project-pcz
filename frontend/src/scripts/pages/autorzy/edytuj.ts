import {requireAccessToken} from "../../auth/require-access-token.ts";
import type {AuthorDTO} from "../../../dto/author/author-dto.ts";
import type {UpdateAuthorDTO} from "../../../dto/author/update-author-dto.ts";

import {InputValidSubject} from "../../alert/input/input-valid-subject.ts";
import {InputValidObserver} from "../../alert/input/input-valid-observer.ts";
import {SaveObserver} from "../../alert/save/save-observer.ts";
import {AuthorUpdateSubject} from "../../alert/author/author-update-subject.ts";
import {DetailsObserver} from "../../alert/details/details-observer.ts";
import {AuthorDetailsSubject} from "../../alert/author/author-details-subject.ts";

// DOM elements
interface AuthorFormElements {
    nameInput: HTMLInputElement;
    surnameInput: HTMLInputElement;
    submitButton: HTMLButtonElement;
    successAlert: HTMLDivElement;
    errorAlert: HTMLDivElement;
    notFoundMessage: HTMLDivElement;
    content: HTMLDivElement;
}

function getFormElements(): AuthorFormElements {
    const elements = {
        nameInput: document.querySelector<HTMLInputElement>("#author-name-input"),
        surnameInput: document.querySelector<HTMLInputElement>("#author-surname-input"),
        submitButton: document.querySelector<HTMLButtonElement>("#submit-author-button"),
        successAlert: document.querySelector<HTMLDivElement>("#author-success-alert"),
        errorAlert: document.querySelector<HTMLDivElement>("#author-danger-alert"),
        notFoundMessage: document.querySelector<HTMLDivElement>("#not-found-message"),
        content: document.querySelector<HTMLDivElement>("#content"),
    };

    if (Object.values(elements).some(element => element === null)) {
        throw new Error("Not every element is present!");
    }

    return elements as AuthorFormElements;
}

// DTO creation
function createAuthorDTO(id: Number, elements: AuthorFormElements): UpdateAuthorDTO {
    return {
        authorId: id.valueOf(),
        name: elements.nameInput!.value.trim(),
        surname: elements.surnameInput!.value.trim(),
    };
}

// Visibility management
function showNotFoundMessage(elements: AuthorFormElements): void {
    elements.notFoundMessage.hidden = false;
    elements.content.hidden = true;
}

function showAuthorContent(elements: AuthorFormElements): void {
    elements.notFoundMessage.hidden = true;
    elements.content.hidden = false;
}

// Subject and Observer configuration
function setupDetailsObserver(elements: AuthorFormElements): AuthorDetailsSubject {
    const subject = new AuthorDetailsSubject();

    const observer = new DetailsObserver<AuthorDTO | undefined>((author) => {
        if (!author) {
            showNotFoundMessage(elements);
            return;
        }
        elements.nameInput.value = author.name;
        elements.surnameInput.value = author.surname;
        showAuthorContent(elements);
    });

    subject.attach(observer);

    return subject;
}

function setupUpdateObserver(elements: AuthorFormElements, accessToken: string): AuthorUpdateSubject {
    const subject = new AuthorUpdateSubject(accessToken);

    const observer = new SaveObserver((wasAuthorSaved: Boolean) => {
        elements.successAlert.classList.toggle("d-none", !wasAuthorSaved);
        elements.errorAlert.classList.toggle("d-none", wasAuthorSaved.valueOf());
    });

    subject.attach(observer);

    return subject;
}

function setupValidationObserver(elements: AuthorFormElements): InputValidSubject {
    const subject = new InputValidSubject();
    const observer = new InputValidObserver((areInputsValid: Boolean) => {
        if (!areInputsValid) {
            elements.errorAlert.classList.remove("d-none");
        }
    });

    subject.attach(observer);
    return subject;
}

// Form submission
function setupSubmitButton(id: Number, elements: AuthorFormElements, updateSubject: AuthorUpdateSubject, validationSubject: InputValidSubject): void {
    elements.submitButton.onclick = async (): Promise<void> => {
        const areInputsValid: Boolean = validationSubject.areInputsValid([
            elements.surnameInput,
            elements.nameInput,
        ]);

        if (!areInputsValid) {
            return;
        }

        await updateSubject.saveElement(createAuthorDTO(id, elements));
    };
}

/** Fills the edit form with the author's name and sets up validation and saving. */
export async function init(): Promise<void> {
    // Prepare author update
    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken) {
        return;
    }

    const elements: AuthorFormElements = getFormElements();

    const params = new URLSearchParams(window.location.search);
    const authorId: Number = Number.parseInt(params.get("id") ?? "", 10);
    if (!Number.isInteger(authorId) || authorId.valueOf() <= 0) {
        showNotFoundMessage(elements);
        return;
    }

    // Get author details
    const detailsSubject: AuthorDetailsSubject = setupDetailsObserver(elements);

    await detailsSubject.getDetailsElement(authorId.valueOf());
    if (!detailsSubject.gotElement) {
        return;
    }

    const updateSubject: AuthorUpdateSubject = setupUpdateObserver(elements, accessToken);

    // Prepare input validation
    const validationSubject: InputValidSubject = setupValidationObserver(elements);

    // Handle form submission
    setupSubmitButton(authorId, elements, updateSubject, validationSubject);
}