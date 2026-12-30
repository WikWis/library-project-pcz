import type {TitleLookupDTO} from "../../../dto/title/title-lookup-dto.ts";

function renderTitleCheckbox(title: TitleLookupDTO): string {
    const label = document.createElement("label");
    label.className = "form-check-label";
    label.htmlFor = `title-${title.titleId}`;
    label.textContent = title.isbn ? `${title.name} (ISBN ${title.isbn})` : title.name;

    return `<div class="form-check">
                <input type="radio" name="titleId" value="${title.titleId}"
                       class="form-check-input" id="title-${title.titleId}"/>
                ${label.outerHTML}
            </div>`;
}

/** Builds radio buttons for selecting one title and shows the ISBN when available. */
export function renderTitleCheckboxes(titles: TitleLookupDTO[]): string {
    return titles.map(renderTitleCheckbox).join("<br>");
}
