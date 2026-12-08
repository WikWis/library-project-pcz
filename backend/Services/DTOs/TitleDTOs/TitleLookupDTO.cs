namespace Services.DTOs.TitleDTOs;

/// <summary>
/// Lookup DTO representing basic information about a title.
/// </summary>
public class TitleLookupDTO
{
    /// <summary>
    /// Unique identifier of the title.
    /// </summary>
    public int TitleId { get; set; }

    /// <summary>
    /// Full name (title) of the publication.
    /// </summary>
    public string Name { get; set; } = string.Empty;

    /// <summary>
    /// Publication release date.
    /// </summary>
    public DateOnly DateOfPublishing { get; set; }

    /// <summary>
    /// International Standard Book Number (ISBN).
    /// </summary>
    public string ISBN { get; set; } = string.Empty;

    /// <summary>
    /// Collection of literary genres assigned to the publication.
    /// </summary>
    public IList<string> Genres { get; set; } = [];
}