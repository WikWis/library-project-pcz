using Model;
using services.DTOs.BorrowingDTOs;

namespace Services.DTOs.PieceDTOs;

/// <summary>
/// Data Transfer Object (DTO) containing full details of a physical library copy (piece), intended for read operations.
/// </summary>
/// <remarks>
/// Includes denormalized title information (<see cref="TitleName"/>) and the full <see cref="BorrowingHistory"/> collection.
/// </remarks>
public class PieceDTO
{
    /// <summary>
    /// Unique identifier of the physical copy.
    /// </summary>
    public int PieceId { get; set; }

    /// <summary>
    /// Identifier of the <see cref="Title"/> to which this physical copy belongs.
    /// </summary>
    public int TitleId { get; set; }

    /// <summary>
    /// Name of the associated publication title. May be <see langword="null"/> if not populated during mapping.
    /// </summary>
    public string? TitleName { get; set; }

    /// <summary>
    /// Current physical condition or lifecycle status of the copy (<see cref="PieceState"/>).
    /// </summary>
    public PieceState State { get; set; }

    /// <summary>
    /// Chronological or historical collection of <see cref="BorrowingDTO"/> records associated with this copy.
    /// </summary>
    public IList<BorrowingDTO> BorrowingHistory { get; set; } = [];
}