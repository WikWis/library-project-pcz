using Services.DTOs.PieceDTOs;
using System;
using System.Collections.Generic;
using System.Text;

namespace Services.Interfaces
{
    /// <summary>
    /// Business service contract responsible for managing physical library copies (pieces) in the system.
    /// </summary>
    public interface IPieceService
    {
        /// <summary>
        /// Retrieves detailed information about a single physical copy, including its associated title and borrowing history.
        /// </summary>
        /// <param name="pieceId">Unique identifier of the physical copy (must be greater than zero).</param>
        /// <returns>
        /// A detailed <see cref="PieceDTO"/> object if found; otherwise, <see langword="null"/>.
        /// </returns>
        /// <exception cref="ArgumentException">Thrown when <paramref name="pieceId"/> is less than or equal to zero.</exception>
        PieceDTO? GetPiece(int pieceId);

        /// <summary>
        /// Retrieves a paginated list of all physical copies sorted in ascending order by identifier.
        /// </summary>
        /// <param name="page">Page number of the results (<b>0-based index</b>).</param>
        /// <param name="pageSize">Maximum number of records retrieved per single page.</param>
        /// <returns>A collection of simplified <see cref="PieceLookupDTO"/> objects.</returns>
        IList<PieceLookupDTO> GetPieces(int page, int pageSize);

        /// <summary>
        /// Retrieves a paginated list of physical copies associated with a specific publication title.
        /// </summary>
        /// <param name="page">Page number of the results (<b>0-based index</b>).</param>
        /// <param name="pageSize">Maximum number of records retrieved per single page.</param>
        /// <param name="titleId">Unique identifier of the publication title (must be greater than zero).</param>
        /// <returns>A collection of <see cref="PieceLookupDTO"/> objects belonging to the specified title.</returns>
        /// <exception cref="ArgumentException">Thrown when <paramref name="titleId"/> is less than or equal to zero.</exception>
        IList<PieceLookupDTO> GetPiecesByTitle(int page, int pageSize, int titleId);

        /// <summary>
        /// Creates a new physical copy for an existing publication title and persists it to the database.
        /// </summary>
        /// <param name="titleId">Unique identifier of the parent <see cref="Model.Title"/>.</param>
        /// <param name="createPieceDto">A <see cref="CreatePieceDTO"/> object containing the initial state and title reference of the new copy.</param>
        /// <returns>The generated identifier (<see cref="int"/>) of the newly created physical copy.</returns>
        /// <exception cref="ArgumentNullException">Thrown when <paramref name="createPieceDto"/> is <see langword="null"/>.</exception>
        /// <exception cref="ArgumentException">Thrown when <c>TitleId</c> in the DTO is less than or equal to zero or <c>State</c> is not a valid <see cref="Model.PieceState"/> value.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when no title exists with the specified <paramref name="titleId"/>.</exception>
        /// <exception cref="InvalidOperationException">Thrown when a database error occurs while saving the new copy.</exception>
        int AddPiece(int titleId, CreatePieceDTO createPieceDto);

        /// <summary>
        /// Updates the physical condition or lifecycle status of an existing copy.
        /// </summary>
        /// <param name="updatePieceDto">An <see cref="UpdatePieceDTO"/> object containing the copy identifier and updated state.</param>
        /// <returns><see langword="true"/> if the update succeeded.</returns>
        /// <exception cref="ArgumentNullException">Thrown when <paramref name="updatePieceDto"/> is <see langword="null"/>.</exception>
        /// <exception cref="ArgumentException">Thrown when <c>PieceId</c> is less than or equal to zero or <c>State</c> is not a valid <see cref="Model.PieceState"/> value.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when no physical copy exists with the specified <c>PieceId</c>.</exception>
        /// <exception cref="InvalidOperationException">Thrown when a concurrency conflict or database error occurs during the update.</exception>
        bool UpdatePiece(UpdatePieceDTO updatePieceDto);

        /// <summary>
        /// Deletes a physical copy from the database if it has no associated borrowing records.
        /// </summary>
        /// <param name="pieceId">Unique identifier of the physical copy to delete (must be greater than zero).</param>
        /// <returns><see langword="true"/> if the deletion succeeded.</returns>
        /// <exception cref="ArgumentException">Thrown when <paramref name="pieceId"/> is less than or equal to zero.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when no physical copy exists with the specified <paramref name="pieceId"/>.</exception>
        /// <exception cref="InvalidOperationException">Thrown when the copy has existing borrowing history or a database constraint prevents deletion.</exception>
        bool DeletePiece(int pieceId);
    }
}