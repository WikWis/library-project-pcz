/** Physical condition or archival state of a copy, independent of its borrowing status. */
export enum PieceState {
    /** The copy is in good condition and suitable for circulation. */
    Good = 0,
    /** The copy is damaged and requires assessment or repair. */
    Damaged = 1,
    /** The library has withdrawn the copy from circulation. */
    Archived = 2,
}