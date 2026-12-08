using services.DTOs.AuthorDTOs;
using services.DTOs.PublisherDTOs;

namespace Services.DTOs.TitleDTOs;

/// <summary>
/// Data Transfer Object (DTO) containing full details of a title, intended for read operations.
/// </summary>
public class TitleDTO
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

    /// <summary>
    /// List of objects representing the authors of the publication (<see cref="AuthorLookupDTO"/>).
    /// </summary>
    public IList<AuthorLookupDTO> Authors { get; set; } = [];

    /// <summary>
    /// Publisher details for the publication (<see cref="PublisherLookupDTO"/>).
    /// </summary>
    public PublisherLookupDTO? Publisher { get; set; }
}