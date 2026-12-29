/** Stage of a reservation or loan for a physical copy. */
export enum BorrowingStatus {
    /** The reader has reserved the copy and has yet to collect it. */
    Reserved = 0,
    /** The reader has checked out the copy. */
    Borrowed = 1,
    /** The reader has returned the copy to the library. */
    Returned = 2,
}
