import {requireAccessToken} from "../../auth/require-access-token.ts";
import type {TitleDTO} from "../../../dto/title/title-dto.ts";
import type {UpdateTitleDTO} from "../../../dto/title/update-title-dto.ts";
import type {AuthorLookupDTO} from "../../../dto/author/author-lookup-dto.ts";
import type {PublisherLookupDTO} from "../../../dto/publisher/publisher-lookup-dto.ts";

import {AuthorService, type AuthorServiceInterface} from "../../../services/author-service.ts";
import {PublisherService, type PublisherServiceInterface} from "../../../services/publisher-service.ts";

import {renderAuthorCheckboxes} from "../../renderers/author/author-checkbox-render.ts";
import {renderPublisherCheckboxes} from "../../renderers/publisher/publisher-checbkox-render.ts";

import {InputValidSubject} from "../../alert/input/input-valid-subject.ts";
import {InputValidObserver} from "../../alert/input/input-valid-observer.ts";
import {TitleUpdateSubject} from "../../alert/title/title-update-subject.ts";
import {TitleDetailsSubject} from "../../alert/title/title-details-subject.ts";
import {SaveObserver} from "../../alert/save/save-observer.ts";
import {DetailsObserver} from "../../alert/details/details-observer.ts";

// DOM elements
interface TitleFormElements {
    nameInput: HTMLInputElement;
    dateOfPublishingInput: HTMLInputElement;
    isbnInput: HTMLInputElement;
    authorsCheckboxList: HTMLDivElement;
    publisherCheckboxList: HTMLDivElement;
    submitButton: HTMLButtonElement;
    successAlert: HTMLDivElement;
    errorAlert: HTMLDivElement;
    notFoundMessage: HTMLDivElement;
    content: HTMLDivElement;
}

function getFormElements(): TitleFormElements {
    const elements = {
        nameInput: document.querySelector<HTMLInputElement>("#title-name-input"),
        dateOfPublishingInput: document.querySelector<HTMLInputElement>("#title-date-of-publishing-input"),
        isbnInput: document.querySelector<HTMLInputElement>("#title-isbn-input"),
        authorsCheckboxList: document.querySelector<HTMLDivElement>("#authors-checkbox-list"),
        publisherCheckboxList: document.querySelector<HTMLDivElement>("#publisher-checkbox-list"),
        submitButton: document.querySelector<HTMLButtonElement>("#submit-title-button"),
        successAlert: document.querySelector<HTMLDivElement>("#title-success-alert"),
        errorAlert: document.querySelector<HTMLDivElement>("#title-danger-alert"),
        notFoundMessage: document.querySelector<HTMLDivElement>("#not-found-message"),
        content: document.querySelector<HTMLDivElement>("#content"),
    };

    if (Object.values(elements).some(element => element === null)) {
        throw new Error("Not every element is present!");
    }

    return elements as TitleFormElements;
}

// Visibility management
function showNotFoundMessage(elements: TitleFormElements): void {
    elements.notFoundMessage.hidden = false;
    elements.content.hidden = true;
}

function showTitleContent(elements: TitleFormElements): void {
    elements.notFoundMessage.hidden = true;
    elements.content.hidden = false;
}

// Pagination
async function getAllPages<T>(fetchPage: (page: Number, pageSize: Number) => Promise<T[]>, pageSize = 100): Promise<T[]> {
    const items: T[] = [];

    let page: Number = 0;
    let result: T[];

    do {
        result = await fetchPage(page.valueOf(), pageSize);
        items.push(...result);
        page = page.valueOf() + 1;
    } while (result.length > 0);

    return items;
}

async function getAllAuthors(pageSize = 100): Promise<AuthorLookupDTO[]> {
    const authorService: AuthorServiceInterface = new AuthorService();

    return getAllPages(
        (page: Number, size: Number): Promise<AuthorLookupDTO[]> => authorService.Index(undefined, page, size),
        pageSize
    );
}

async function getAllPublishers(pageSize = 100): Promise<PublisherLookupDTO[]> {
    const publisherService: PublisherServiceInterface = new PublisherService();

    return getAllPages(
        (page: Number, size: Number): Promise<PublisherLookupDTO[]> => publisherService.Index(page, size),
        pageSize
    );
}

// Checkbox management
async function loadCheckboxes(elements: TitleFormElements): Promise<void> {
    const [authors, publishers] = await Promise.all([
        getAllAuthors(),
        getAllPublishers(),
    ]);

    elements.authorsCheckboxList.innerHTML = renderAuthorCheckboxes(authors);
    elements.publisherCheckboxList.innerHTML = renderPublisherCheckboxes(publishers);
}

function getSelectedGenres(): HTMLInputElement[] {
    return Array.from(document.querySelectorAll<HTMLInputElement>('input[id^="title-genre-input-"]:checked'));
}

function getSelectedAuthors(): HTMLInputElement[] {
    return Array.from(document.querySelectorAll<HTMLInputElement>('input[name="authorId"]:checked'));
}

function getSelectedPublisher(): HTMLInputElement | null {
    return document.querySelector<HTMLInputElement>('input[name="publisherId"]:checked');
}

function fillTitleInputs(title: TitleDTO, elements: TitleFormElements): void {
    // Basic inputs
    elements.nameInput.value = title.name;
    elements.dateOfPublishingInput.value = title.dateOfPublishing.toString().slice(0, 10);
    elements.isbnInput.value = title.isbn.toString();

    // Genres
    const selectedGenres = new Set(title.genres);

    document.querySelectorAll<HTMLInputElement>('input[id^="title-genre-input-"]').forEach(checkbox => {
        checkbox.checked = selectedGenres.has(checkbox.value);
    });

    // Authors
    const selectedAuthors = new Set(title.authors.map(author => author.authorId));

    document.querySelectorAll<HTMLInputElement>('input[name="authorId"]').forEach(checkbox => {
        checkbox.checked = selectedAuthors.has(Number(checkbox.value));
    });

    // Publisher
    document.querySelectorAll<HTMLInputElement>('input[name="publisherId"]').forEach(checkbox => {
        checkbox.checked =
            title.publisher !== null &&
            Number(checkbox.value) === title.publisher.publisherId;
    });
}

// DTO creation
function createTitleDTO(id: Number, elements: TitleFormElements): UpdateTitleDTO {
    const selectedPublisher: HTMLInputElement | null = getSelectedPublisher();

    return {
        titleId: id.valueOf(),
        name: elements.nameInput.value.trim(),
        dateOfPublishing: elements.dateOfPublishingInput.value,
        isbn: elements.isbnInput.value,

        genres: getSelectedGenres().map(genre => genre.value),

        authors: getSelectedAuthors().map(author => ({
            authorId: Number.parseInt(author.value, 10),
            name: "",
            surname: "",
        })),

        publisher: selectedPublisher
            ? {
                publisherId: Number.parseInt(selectedPublisher.value, 10),
                name: "",
            }
            : null,
    };
}

// Subject and Observer configuration
function setupDetailsObserver(elements: TitleFormElements, accessToken: string): TitleDetailsSubject {
    const subject = new TitleDetailsSubject(accessToken);

    const observer = new DetailsObserver<TitleDTO | undefined>(title => {
        if (!title) {
            showNotFoundMessage(elements);
            return;
        }

        fillTitleInputs(title, elements);
        showTitleContent(elements);
    });

    subject.attach(observer);

    return subject;
}

function setupUpdateSubject(elements: TitleFormElements, accessToken: string): TitleUpdateSubject {
    const subject = new TitleUpdateSubject(accessToken);

    const observer = new SaveObserver((wasTitleUpdated: Boolean) => {
        elements.successAlert.classList.toggle("d-none", !wasTitleUpdated);
        elements.errorAlert.classList.toggle("d-none", wasTitleUpdated.valueOf());
    });

    subject.attach(observer);

    return subject;
}

function setupValidationSubject(elements: TitleFormElements): InputValidSubject {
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
function setupSubmitButton(id: Number, elements: TitleFormElements, updateSubject: TitleUpdateSubject,
                           validationSubject: InputValidSubject): void {
    elements.submitButton.onclick = async (): Promise<void> => {
        const areInputsValid = validationSubject.areInputsValid([
            elements.nameInput,
            elements.dateOfPublishingInput,
            elements.isbnInput,
        ]);

        if (!areInputsValid) {
            return;
        }

        const titleDto: UpdateTitleDTO = createTitleDTO(id, elements);

        await updateSubject.saveElement(titleDto);
    };
}

// Initialization
/** Fills the form with the current title details and sets up validation and saving. */
export async function init(): Promise<void> {
    const elements: TitleFormElements = getFormElements();

    const params = new URLSearchParams(window.location.search);
    const id: Number = Number.parseInt(params.get("id") ?? "", 10);
    if (!Number.isInteger(id) || id.valueOf() <= 0) {
        showNotFoundMessage(elements);
        return;
    }

    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken) {
        return;
    }

    // Load authors and publishers
    await loadCheckboxes(elements);

    // Get title details
    const detailsSubject: TitleDetailsSubject = setupDetailsObserver(elements, accessToken);

    const title: TitleDTO | undefined = await detailsSubject.getDetailsElement(id);
    if (!title) {
        showNotFoundMessage(elements);
        return;
    }

    // Prepare title update
    const updateSubject: TitleUpdateSubject = setupUpdateSubject(elements, accessToken);

    // Prepare input validation
    const validationSubject: InputValidSubject = setupValidationSubject(elements);

    // Handle form submission
    setupSubmitButton(id, elements, updateSubject, validationSubject);
}