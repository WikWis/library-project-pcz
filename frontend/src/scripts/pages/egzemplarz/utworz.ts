import {requireAccessToken} from "../../auth/require-access-token.ts";
import type {CreatePieceDTO} from "../../../dto/piece/create-piece-dto.ts";
import type {TitleLookupDTO} from "../../../dto/title/title-lookup-dto.ts";
import {TitleService, type TitleServiceInterface} from "../../../services/title-service.ts";
import {renderTitleCheckboxes} from "../../renderers/titles/title-checkbox-render.ts";
import {InputValidSubject} from "../../alert/input/input-valid-subject.ts";
import {InputValidObserver} from "../../alert/input/input-valid-observer.ts";
import {PieceSaveSubject} from "../../alert/piece/piece-save-subject.ts";
import {SaveObserver} from "../../alert/save/save-observer.ts";
import type {SaveSubject} from "../../alert/save/save-subject.ts";

const titleIdInput: HTMLInputElement | null = document.querySelector<HTMLInputElement>("#piece-title-id-input");
const titleCheckboxList: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#title-checkbox-list");
const stateInput: HTMLSelectElement | null = document.querySelector<HTMLSelectElement>("#piece-state-input");

const createPieceButton: HTMLButtonElement | null = document.querySelector<HTMLButtonElement>("#submit-piece-button");
const creationSuccessAlert: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#piece-success-alert");
const errorAlert: HTMLDivElement | null = document.querySelector<HTMLDivElement>("#piece-danger-alert");

function createPieceDTO(titleIdInput: HTMLInputElement, stateInput: HTMLSelectElement): CreatePieceDTO {
    return {
        titleId: Number.parseInt(titleIdInput.value),
        state: Number.parseInt(stateInput.value)
    };
}

async function getAllTitles(pageSize = 100): Promise<TitleLookupDTO[]> {
    const titleService: TitleServiceInterface = new TitleService();
    const titles: TitleLookupDTO[] = [];

    let page: Number = 0;
    let result: TitleLookupDTO[];
    do {
        result = await titleService.Index(undefined, page, pageSize);
        titles.push(...result);
        page = page.valueOf() + 1;
    } while (result.length != 0);

    return titles;
}

/** Loads the available titles and sets up the form for adding a physical copy. */
export async function init(): Promise<void> {
    if (!titleIdInput || !titleCheckboxList || !stateInput || !createPieceButton || !creationSuccessAlert || !errorAlert) {
        throw new Error("Not every element is present!");
    }

    const accessToken: string | undefined = requireAccessToken();
    if (!accessToken) {
        return;
    }

    titleCheckboxList.innerHTML = renderTitleCheckboxes(await getAllTitles());

    const pieceCreationSubject: SaveSubject<CreatePieceDTO> = new PieceSaveSubject(accessToken);
    const pieceCreationObserver: SaveObserver = new SaveObserver((wasPieceCreated: Boolean) => {
        if (wasPieceCreated) {
            stateInput.value = "0";
        }
        creationSuccessAlert.classList.toggle("d-none", !wasPieceCreated);
        errorAlert.classList.toggle("d-none", wasPieceCreated.valueOf());
    });
    pieceCreationSubject.attach(pieceCreationObserver);

    const inputValidSubject: InputValidSubject = new InputValidSubject();
    const inputValidationObserver: InputValidObserver = new InputValidObserver((areInputsValid: Boolean) => {
        if (!areInputsValid) {
            creationSuccessAlert.classList.toggle("d-none", true);
            errorAlert.classList.toggle("d-none", areInputsValid);
        }
    });
    inputValidSubject.attach(inputValidationObserver);

    createPieceButton.onclick = async () => {
        const pieceSelectedTitle: HTMLInputElement | null = document.querySelector<HTMLInputElement>('input[name="titleId"]:checked');
        titleIdInput.value = pieceSelectedTitle?.value ?? "";

        const areInputsValid: boolean = inputValidSubject.areInputsValid([titleIdInput]);
        if (!areInputsValid) {
            return;
        }

        const pieceDto: CreatePieceDTO = createPieceDTO(titleIdInput, stateInput);
        await pieceCreationSubject.saveElement(pieceDto);
    };
}
