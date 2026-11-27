using Services.DTOs.TitleDTOs;
using System;
using System.Collections.Generic;
using System.Text;

namespace Services.Interfaces
{
    /// <summary>
    /// Business service contract responsible for managing publications (titles) in the system.
    /// </summary>
    public interface ITitleService
    {
        /// <summary>
        /// Retrieves detailed information about a single title, including its list of authors and publisher details.
        /// </summary>
        /// <param name="titleId">Unique identifier of the title (must be greater than zero).</param>
        /// <returns>A task representing the asynchronous operation, returning a detailed <see cref="TitleDTO"/> object.</returns>
        /// <exception cref="ArgumentException">Thrown when <paramref name="titleId"/> is less than or equal to zero.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when a title with the specified identifier does not exist in the database.</exception>
        Task<TitleDTO> GetTitleAsync(int titleId);

        /// <summary>
        /// Retrieves a paginated list of all titles sorted in ascending order by identifier.
        /// </summary>
        /// <param name="page">Page number of the results (<b>0-based index</b>).</param>
        /// <param name="pageSize">Maximum number of records retrieved per single page.</param>
        /// <returns>A task representing the asynchronous operation, returning a collection of simplified <see cref="TitleLookupDTO"/> objects.</returns>
        Task<IList<TitleLookupDTO>> GetTitlesAsync(int page, int pageSize);

        /// <summary>
        /// Retrieves a paginated list of titles assigned to a specific author.
        /// </summary>
        /// <param name="page">Page number of the results (<b>0-based index</b>).</param>
        /// <param name="pageSize">Maximum number of records retrieved per single page.</param>
        /// <param name="authorId">Unique identifier of the author (must be greater than zero).</param>
        /// <returns>A task representing the asynchronous operation, returning a collection of <see cref="TitleLookupDTO"/> objects associated with the author.</returns>
        /// <exception cref="ArgumentException">Thrown when <paramref name="authorId"/> is less than or equal to zero.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when an author with the specified identifier does not exist in the database.</exception>
        Task<IList<TitleLookupDTO>> GetTitlesByAuthorAsync(int page, int pageSize, int authorId);

        /// <summary>
        /// Retrieves a paginated list of titles published by a specific publisher.
        /// </summary>
        /// <param name="page">Page number of the results (<b>0-based index</b>).</param>
        /// <param name="pageSize">Maximum number of records retrieved per single page.</param>
        /// <param name="publisherId">Unique identifier of the publisher (must be greater than zero).</param>
        /// <returns>A task representing the asynchronous operation, returning a collection of <see cref="TitleLookupDTO"/> objects associated with the publisher.</returns>
        /// <exception cref="ArgumentException">Thrown when <paramref name="publisherId"/> is less than or equal to zero.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when a publisher with the specified identifier does not exist in the database.</exception>
        Task<IList<TitleLookupDTO>> GetTitlesByPublisherAsync(int page, int pageSize, int publisherId);

        /// <summary>
        /// Creates a new publication in the database after validating business rules and relationships.
        /// </summary>
        /// <param name="createTitleDto">A <see cref="CreateTitleDTO"/> object containing the data for the new title, authors, and publisher.</param>
        /// <returns>A task representing the asynchronous operation, returning the generated identifier (<see cref="int"/>) of the newly created title.</returns>
        /// <exception cref="ArgumentNullException">Thrown when <paramref name="createTitleDto"/> is <see langword="null"/>.</exception>
        /// <exception cref="ArgumentException">Thrown when the publication date is in the future.</exception>
        /// <exception cref="InvalidOperationException">Thrown when a publication with the specified ISBN already exists in the system.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when the specified publisher or at least one of the specified authors does not exist in the database.</exception>
        Task<int> AddTitleAsync(CreateTitleDTO createTitleDto);

        /// <summary>
        /// Updates the details of an existing publication and overwrites its associations with authors and publisher.
        /// </summary>
        /// <param name="updateTitleDto">An <see cref="UpdateTitleDTO"/> object containing the title identifier and updated fields.</param>
        /// <returns>A <see cref="Task"/> representing the asynchronous update operation.</returns>
        /// <exception cref="ArgumentNullException">Thrown when <paramref name="updateTitleDto"/> is <see langword="null"/>.</exception>
        /// <exception cref="ArgumentException">Thrown when <c>TitleId</c> is less than or equal to zero or the publication date is in the future.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when the title being updated, the specified publisher, or any of the authors does not exist in the database.</exception>
        /// <exception cref="InvalidOperationException">Thrown when the specified ISBN is already assigned to another title.</exception>
        Task UpdateTitleAsync(UpdateTitleDTO updateTitleDto);

        /// <summary>
        /// Deletes a publication from the database based on its identifier.
        /// </summary>
        /// <param name="titleId">Unique identifier of the title to delete (must be greater than zero).</param>
        /// <returns>A <see cref="Task"/> representing the asynchronous deletion operation.</returns>
        /// <exception cref="ArgumentException">Thrown when <paramref name="titleId"/> is less than or equal to zero.</exception>
        /// <exception cref="KeyNotFoundException">Thrown when a title with the specified identifier does not exist in the database.</exception>
        Task DeleteTitleAsync(int titleId);
    }
}