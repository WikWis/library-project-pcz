import {requireAccessToken} from "../../auth/require-access-token.ts";
import type {PublisherDTO} from "../../../dto/publisher/publisher-dto.ts";
import type {UpdatePublisherDTO} from "../../../dto/publisher/update-publisher-dto.ts";

import {DetailsObserver} from "../../alert/details/details-observer.ts";
import {PublisherDetailsSubject} from "../../alert/publisher/publisher-details-subject.ts";

import {InputValidSubject} from "../../alert/input/input-valid-subject.ts";
import {InputValidObserver} from "../../alert/input/input-valid-observer.ts";

import {SaveObserver} from "../../alert/save/save-observer.ts";
import {PublisherUpdateSubject} from "../../alert/publisher/publisher-update-subject.ts";

// DOM elements
interface PublisherFormElements {
    nameInput: HTMLInputElement;
    submitButton: HTMLButtonElement;
    successAlert: HTMLDivElement;
    errorAlert: HTMLDivElement;
    notFoundMessage: HTMLDivElement;
    content: HTMLDivElement;
}

function getFormElements(): PublisherFormElements {
    const elements = {
        nameInput: document.querySelector<HTMLInputElement>("#publisher-name-input"),
        submitButton: document.querySelector<HTMLButtonElement>("#submit-publisher-button"),
        successAlert: document.querySelector<HTMLDivElement>("#publisher-success-alert"),
        errorAlert: document.querySelector<HTMLDivElement>("#publisher-danger-alert"),
        notFoundMessage: document.querySelector<HTMLDivElement>("#not-found-message"),
        content: document.querySelector<HTMLDivElement>("#content"),
    };

    if (Object.values(elements).some(element => element === null)) {
        throw new Error("Not every element is present!");
    }

    return elements as PublisherFormElements;
}

// Visibility management
function showNotFoundMessage(elements: PublisherFormElements): void {
    elements.notFoundMessage.hidden = false;
    elements.content.hidden = true;
}

function showPublisherContent(elements: PublisherFormElements): void {
    elements.notFoundMessage.hidden = true;
    elements.content.hidden = false;
}

// DTO creation
function createPublisherDTO(id: Number, elements: PublisherFormElements): UpdatePublisherDTO {
    return {
        publisherId: id.valueOf(),
        name: elements.nameInput.value.trim(),
    };
}

// Subject and Observer configuration
function setupDetailsObserver(elements: PublisherFormElements): PublisherDetailsSubject {
    const subject = new PublisherDetailsSubject();

    const observer = new DetailsObserver<PublisherDTO | undefined>(publisher => {
        if (!publisher) {
            showNotFoundMessage(elements);
            return;
        }

        elements.nameInput.value = publisher.name;

        showPublisherContent(elements);
    });

    subject.attach(observer);

    return subject;
}

function setupUpdateSubject(elements: PublisherFormElements, accessToken: string): PublisherUpdateSubject {
    const subject = new PublisherUpdateSubject(accessToken);

    const observer = new SaveObserver((wasPublisherUpdated: Boolean) => {
        elements.successAlert.classList.toggle("d-none", !wasPublisherUpdated);
        elements.errorAlert.classList.toggle("d-none", wasPublisherUpdated.valueOf());
    });

    subject.attach(observer);

    return subject;
}

function setupValidationSubject(
    elements: PublisherFormElements
): InputValidSubject {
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
function setupSubmitButton(id: Number, elements: PublisherFormElements, updateSubject: PublisherUpdateSubject,
                           validationSubject: InputValidSubject): void {
    elements.submitButton.onclick = async (): Promise<void> => {
        const areInputsValid = validationSubject.areInputsValid([
            elements.nameInput,
        ]);

        if (!areInputsValid) {
            return;
        }

        const publisherDto = createPublisherDTO(id.valueOf(), elements);

        await updateSubject.saveElement(publisherDto);
    };
}

// Initialization
/** Fills the edit form with the publisher's name and sets up validation and saving. */
export async function init(): Promise<void> {
    const elements: PublisherFormElements = getFormElements();

    const params = new URLSearchParams(window.location.search);
    const id: Number = Number.parseInt(params.get("id") ?? "", 10);

    if (!Number.isInteger(id) || id.valueOf() <= 0) {
        showNotFoundMessage(elements);
        return;
    }

    // Get publisher details
    const detailsSubject: PublisherDetailsSubject = setupDetailsObserver(elements);

    await detailsSubject.getDetailsElement(id.valueOf());

    if (!detailsSubject.gotElement) {
        return;
    }

    // Prepare publisher update
    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken) {
        return;
    }

    const updateSubject: PublisherUpdateSubject = setupUpdateSubject(elements, accessToken);

    // Prepare input validation
    const validationSubject: InputValidSubject = setupValidationSubject(elements);

    // Handle form submission
    setupSubmitButton(id, elements, updateSubject, validationSubject);
}