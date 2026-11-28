using Model;

namespace Services.DTOs.PieceDTOs;

/// <summary>
/// Lookup DTO representing basic identification and status details of a physical library copy.
/// </summary>
/// <remarks>
/// Omits the borrowing history collection to provide a lightweight payload for list views and nested objects.
/// </remarks>
public class PieceLookupDTO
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
    /// Current physical condition or lifecycle status of the copy (<see cref="PieceState"/>).
    /// </summary>
    public PieceState State { get; set; }
}