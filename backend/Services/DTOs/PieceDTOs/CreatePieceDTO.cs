using Model;
using services.DTOs.BorrowingDTOs;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Services.DTOs.PieceDTOs
{
    /// <summary>
    /// DTO used when requesting the creation of a new physical copy (piece) for an existing title.
    /// </summary>
    public class CreatePieceDTO
    {
        /// <summary>
        /// Identifier of the <see cref="Title"/> that the new physical copy represents.
        /// </summary>
        public int TitleId { get; set; }

        /// <summary>
        /// Initial physical condition or status of the new copy (<see cref="PieceState"/>). Defaults to <see cref="PieceState.Good"/>.
        /// </summary>
        /// <remarks>Validated against defined <see cref="PieceState"/> enum values.</remarks>
        [EnumDataType(typeof(PieceState), ErrorMessage = "Nieprawidłowy stan egzemplarza.")]
        public PieceState State { get; set; } = PieceState.Good;
    }
}