using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Services.DTOs.TitleDTOs;
using Services.Interfaces;

namespace main.Controllers;

/// <summary>
/// REST API controller responsible for managing library titles (publications) under the <c>/api/titles</c> endpoint.
/// </summary>
[ApiController]
[Route("/api/titles")]
public class TitleController : ControllerBase
{
    private readonly ITitleService _titleService;

    /// <summary>
    /// Initializes a new instance of the <see cref="TitleController"/> class.
    /// </summary>
    /// <param name="titleService">Business service (<see cref="ITitleService"/>) handling title operations.</param>
    public TitleController(ITitleService titleService)
    {
        _titleService = titleService;
    }

    /// <summary>
    /// Retrieves a paginated list of titles, optionally filtered by author or publisher (<c>GET /api/titles</c>).
    /// </summary>
    /// <param name="authorId">Optional author identifier used to filter results.</param>
    /// <param name="publisherId">Optional publisher identifier used to filter results (evaluated if <paramref name="authorId"/> is <see langword="null"/>).</param>
    /// <param name="page">Page number of the results (<b>0-based index</b>, defaults to <c>0</c>).</param>
    /// <param name="pageSize">Maximum number of records per page (defaults to <c>20</c>).</param>
    /// <returns>An <see cref="IActionResult"/> containing a collection of <see cref="TitleLookupDTO"/> items or an error message.</returns>
    /// <response code="200">Returns the paginated list of <see cref="TitleLookupDTO"/> objects.</response>
    /// <response code="400">Thrown when query parameters (e.g., negative IDs) are invalid.</response>
    /// <response code="404">Thrown when the specified author or publisher does not exist.</response>
    [HttpGet]
    public async Task<IActionResult> Index(
        [FromQuery] int? authorId, [FromQuery] int? publisherId, [FromQuery] int page = 0, [FromQuery] int pageSize = 20)
    {
        try
        {
            IList<TitleLookupDTO> titleLookupDtos;

            if (authorId != null)
            {
                titleLookupDtos = await _titleService.GetTitlesByAuthorAsync(page, pageSize, authorId.Value);
            }
            else if (publisherId != null)
            {
                titleLookupDtos = await _titleService.GetTitlesByPublisherAsync(page, pageSize, publisherId.Value);
            }
            else
            {
                titleLookupDtos = await _titleService.GetTitlesAsync(page, pageSize);
            }

            return Ok(titleLookupDtos);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Retrieves detailed information about a specific title by its identifier (<c>GET /api/titles/{titleId}</c>).
    /// </summary>
    /// <remarks>
    /// Requires authentication with either the <c>reader</c> or <c>librarian</c> role.
    /// </remarks>
    /// <param name="titleId">Unique identifier of the title.</param>
    /// <returns>An <see cref="IActionResult"/> containing the detailed <see cref="TitleDTO"/> object.</returns>
    /// <response code="200">Returns the requested <see cref="TitleDTO"/> object.</response>
    /// <response code="400">Thrown when <paramref name="titleId"/> is less than or equal to zero.</response>
    /// <response code="401">Thrown when the user is not authenticated.</response>
    /// <response code="403">Thrown when the authenticated user lacks the required role.</response>
    /// <response code="404">Thrown when no title exists with the specified <paramref name="titleId"/>.</response>
    [HttpGet("{titleId:int}")]
    [Authorize(Roles = "reader, librarian")]
    public async Task<IActionResult> Details(int titleId)
    {
        try
        {
            var titleDto = await _titleService.GetTitleAsync(titleId);
            return Ok(titleDto);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Creates a new title in the library catalog (<c>POST /api/titles</c>).
    /// </summary>
    /// <remarks>
    /// Restricted to users with the <c>librarian</c> role.
    /// </remarks>
    /// <param name="createTitleDto">The <see cref="CreateTitleDTO"/> payload containing details of the new title.</param>
    /// <returns>An <see cref="IActionResult"/> pointing to the newly created resource along with its <see cref="TitleDTO"/> representation.</returns>
    /// <response code="201">Title successfully created; returns the created <see cref="TitleDTO"/> and <c>Location</c> header.</response>
    /// <response code="400">Thrown when the request body is missing or contains invalid field values (e.g., future publication date).</response>
    /// <response code="401">Thrown when the user is not authenticated.</response>
    /// <response code="403">Thrown when the authenticated user does not have the <c>librarian</c> role.</response>
    /// <response code="404">Thrown when the specified publisher or any of the authors does not exist.</response>
    /// <response code="409">Thrown when a title with the provided ISBN already exists.</response>
    [HttpPost]
    [Authorize(Roles = "librarian")]
    public async Task<IActionResult> Create([FromBody] CreateTitleDTO? createTitleDto)
    {
        if (createTitleDto == null)
            return BadRequest(new { message = "Brak danych w treści żądania." });

        try
        {
            int newTitleId = await _titleService.AddTitleAsync(createTitleDto);
            var createdTitle = await _titleService.GetTitleAsync(newTitleId);

            return CreatedAtAction(nameof(Details), new { titleId = newTitleId }, createdTitle);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Updates an existing title identified by <paramref name="titleId"/> (<c>PUT /api/titles/{titleId}</c>).
    /// </summary>
    /// <remarks>
    /// Restricted to users with the <c>librarian</c> role. Maps the route <paramref name="titleId"/> and body <see cref="CreateTitleDTO"/> into an <see cref="UpdateTitleDTO"/> internally.
    /// </remarks>
    /// <param name="titleId">Unique identifier of the title to update.</param>
    /// <param name="createTitleDto">The <see cref="CreateTitleDTO"/> payload containing updated publication data.</param>
    /// <returns>An <see cref="IActionResult"/> containing the updated <see cref="TitleDTO"/> object.</returns>
    /// <response code="200">Title successfully updated; returns the updated <see cref="TitleDTO"/>.</response>
    /// <response code="400">Thrown when the request body is missing, <paramref name="titleId"/> is invalid, or data validation fails.</response>
    /// <response code="401">Thrown when the user is not authenticated.</response>
    /// <response code="403">Thrown when the authenticated user does not have the <c>librarian</c> role.</response>
    /// <response code="404">Thrown when the target title, publisher, or any specified author does not exist.</response>
    /// <response code="409">Thrown when the updated ISBN conflicts with another existing title.</response>
    [HttpPut("{titleId:int}")]
    [Authorize(Roles = "librarian")]
    public async Task<IActionResult> Update(int titleId, [FromBody] CreateTitleDTO? createTitleDto)
    {
        if (createTitleDto == null)
        {
            return BadRequest(new { message = "Brak danych w treści żądania." });
        }

        var updateDto = new UpdateTitleDTO()
        {
            TitleId = titleId,
            Name = createTitleDto.Name,
            DateOfPublishing = createTitleDto.DateOfPublishing,
            ISBN = createTitleDto.ISBN,
            Genres = createTitleDto.Genres,
            Authors = createTitleDto.Authors,
            Publisher = createTitleDto.Publisher
        };

        try
        {
            await _titleService.UpdateTitleAsync(updateDto);
            var updatedTitle = await _titleService.GetTitleAsync(titleId);

            return Ok(updatedTitle);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Deletes a specific title from the library catalog (<c>DELETE /api/titles/{titleId}</c>).
    /// </summary>
    /// <remarks>
    /// Restricted to users with the <c>librarian</c> role.
    /// </remarks>
    /// <param name="titleId">Unique identifier of the title to delete.</param>
    /// <returns>An empty <see cref="NoContentResult"/> upon successful deletion.</returns>
    /// <response code="204">Title successfully deleted; no content returned.</response>
    /// <response code="400">Thrown when <paramref name="titleId"/> is less than or equal to zero.</response>
    /// <response code="401">Thrown when the user is not authenticated.</response>
    /// <response code="403">Thrown when the authenticated user does not have the <c>librarian</c> role.</response>
    /// <response code="404">Thrown when no title exists with the specified <paramref name="titleId"/>.</response>
    [HttpDelete("{titleId:int}")]
    [Authorize(Roles = "librarian")]
    public async Task<IActionResult> Delete(int titleId)
    {
        try
        {
            await _titleService.DeleteTitleAsync(titleId);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}