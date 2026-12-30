import type {AuthorLookupDTO} from "../../../dto/author/author-lookup-dto.ts";
import type {PublisherLookupDTO} from "../../../dto/publisher/publisher-lookup-dto.ts";

/** Returns each author's given name as an HTML list item. */
export function renderAuthors(authorLookupDTOS: AuthorLookupDTO[]): string {
    return authorLookupDTOS
        .map(author => `<li class="list-group-item">${author.name}</li>`)
        .join("\n")
}

/** Displays each genre as a separate badge. */
export function renderGenres(genres: string[]): string {
    return genres
        .map(genre => ` <span class="badge bg-secondary me-1">
                                    ${genre}
                                </span>`)
        .join("\n")
}

/** Shows the publisher name or a message if no publisher is assigned. */
export function renderPublisher(publisherLookupDTO: PublisherLookupDTO | null): string {
    if (publisherLookupDTO === null) {
        return `<span class="text-muted">
                    Brak przypisanego wydawcy
                </span>`
    }

    return `<span>
                ${publisherLookupDTO.name}
            </span>`
}