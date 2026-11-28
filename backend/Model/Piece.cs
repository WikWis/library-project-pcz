using System;
using System.Collections.Generic;
using System.Text;

namespace Model
{
    /// <summary>
    /// Represents the physical condition or lifecycle status of a library copy (piece).
    /// </summary>
    public enum PieceState
    {
        /// <summary>
        /// The copy is in good physical condition and available for borrowing.
        /// </summary>
        Good,

        /// <summary>
        /// The copy is damaged and cannot be borrowed until repaired or assessed.
        /// </summary>
        Damaged,

        /// <summary>
        /// The copy has been withdrawn from active circulation and archived.
        /// </summary>
        Archived,
        //InRepair
    }

    /// <summary>
    /// Represents an individual physical copy (item) of a <see cref="Title"/> in the library inventory.
    /// </summary>
    public class Piece
    {
        /// <summary>
        /// Unique identifier of the physical copy (primary key).
        /// </summary>
        public int PieceId { get; set; }

        /// <summary>
        /// Navigation property representing the <see cref="Title"/> to which this physical copy belongs.
        /// </summary>
        public virtual Title? Title { get; set; }

        /// <summary>
        /// Current physical condition or lifecycle state of the copy (<see cref="PieceState"/>). Defaults to <see cref="PieceState.Good"/>.
        /// </summary>
        public PieceState State { get; set; } = PieceState.Good;

        /// <summary>
        /// Collection of all <see cref="Borrowing"/> records associated with this physical copy (one-to-many relationship).
        /// </summary>
        public virtual ICollection<Borrowing> BorrowingHistory { get; set; } = [];
    }
}