using Model;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Services.DTOs.PieceDTOs
{
    /// <summary>
    /// DTO used when requesting an update to an existing physical copy's status.
    /// </summary>
    public class UpdatePieceDTO
    {
        /// <summary>
        /// Unique identifier of the physical copy being updated.
        /// </summary>
        public int PieceId { get; set; }

        /// <summary>
        /// Updated physical condition or lifecycle status of the copy (<see cref="PieceState"/>).
        /// </summary>
        /// <remarks>Validated against defined <see cref="PieceState"/> enum values.</remarks>
        [EnumDataType(typeof(PieceState), ErrorMessage = "Nieprawidłowy stan egzemplarza.")]
        public PieceState State { get; set; }
    }
}