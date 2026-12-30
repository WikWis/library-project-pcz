import type {PieceDTO} from "../../../dto/piece/piece-dto.ts";
import {PieceState} from "../../../dto/piece/piece-state.ts";

const pieceStateLabels: Record<PieceState, string> = {
    [PieceState.Good]: "Dobry",
    [PieceState.Damaged]: "Uszkodzony",
    [PieceState.Archived]: "Zarchiwizowany",
};

function renderPieceTableRow(pieceDTO: PieceDTO): string {
    return `<tr>
                    <td>${pieceDTO.titleName ?? "Brak tytułu"}</td>
                    <td>${pieceStateLabels[pieceDTO.state] ?? "Nieznany"}</td>
                    <td><a href="/egzemplarz/detale?id=${pieceDTO.pieceId}">Historia wypożyczenia</a></td>
                    <td><a class="btn btn-primary btn-sm" href="/rezerwacja/utworz?id=${pieceDTO.pieceId}">Zarezerwuj</a></td>
            </tr>`
}

/** Lists copies by title and condition with links to their borrowing history and reservation form. */
export function renderPieceTable(pieceDTOS: PieceDTO[]): string {
    const tableRows: string = pieceDTOS.map(renderPieceTableRow).join("\n");

    return `
         <table class="table table-striped table-bordered">
            <thead>
            <tr>
                <th scope="col">Tytuł</th>
                <th scope="col">Stan</th>
                <th scope="col">Linki</th>
                <th scope="col">Rezerwacja</th>
            </tr>
            </thead>
            <tbody>
                ${tableRows}
            </tbody>
         </table>
        `
}


