using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Services.DTOs.PieceDTOs;
using Services.Interfaces;

namespace main.Controllers
{
    /// <summary>
    /// REST API controller responsible for managing physical library copies (pieces) under the <c>/api/pieces</c> endpoint.
    /// </summary>
    [ApiController]
    [Route("/api/pieces")]
    public class PieceController : Controller
    {
        private readonly IPieceService pieceService;

        /// <summary>
        /// Initializes a new instance of the <see cref="PieceController"/> class.
        /// </summary>
        /// <param name="pieceService">Business service (<see cref="IPieceService"/>) handling physical copy operations.</param>
        public PieceController(IPieceService pieceService)
        {
            this.pieceService = pieceService;
        }

        /// <summary>
        /// Retrieves a paginated list of physical copies, optionally filtered by publication title (<c>GET /api/pieces</c>).
        /// </summary>
        /// <remarks>
        /// Requires authentication with either the <c>reader</c> or <c>librarian</c> role.
        /// </remarks>
        /// <param name="titleId">Optional publication title identifier used to filter the returned copies.</param>
        /// <param name="page">Page number of the results (<b>0-based index</b>, defaults to <c>0</c>).</param>
        /// <param name="pageSize">Maximum number of records per page (defaults to <c>20</c>).</param>
        /// <returns>An <see cref="IActionResult"/> containing a collection of <see cref="PieceLookupDTO"/> items or an error message.</returns>
        /// <response code="200">Returns the paginated list of <see cref="PieceLookupDTO"/> objects.</response>
        /// <response code="400">Returned when pagination parameters or <paramref name="titleId"/> are invalid.</response>
        /// <response code="401">Returned when the user is not authenticated.</response>
        /// <response code="403">Returned when the authenticated user lacks the required role.</response>
        [HttpGet]
        [Authorize(Roles = "reader, librarian")]
        public IActionResult Index([FromQuery] int? titleId, [FromQuery] int page = 0, [FromQuery] int pageSize = 20)
        {
            try
            {
                var pieceLookupDtos = titleId == null
                    ? pieceService.GetPieces(page, pageSize)
                    : pieceService.GetPiecesByTitle(page, pageSize, titleId.Value);

                return Ok(pieceLookupDtos);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        /// <summary>
        /// Retrieves detailed information about a specific physical copy by its identifier (<c>GET /api/pieces/{pieceId}</c>).
        /// </summary>
        /// <remarks>
        /// Requires authentication with either the <c>reader</c> or <c>librarian</c> role.
        /// </remarks>
        /// <param name="pieceId">Unique identifier of the physical copy.</param>
        /// <returns>An <see cref="IActionResult"/> containing the detailed <see cref="PieceDTO"/> object.</returns>
        /// <response code="200">Returns the requested <see cref="PieceDTO"/> object.</response>
        /// <response code="400">Returned when <paramref name="pieceId"/> is less than or equal to zero.</response>
        /// <response code="401">Returned when the user is not authenticated.</response>
        /// <response code="403">Returned when the authenticated user lacks the required role.</response>
        /// <response code="404">Returned when no physical copy exists with the specified <paramref name="pieceId"/>.</response>
        [HttpGet("{pieceId:int}")]
        [Authorize(Roles = "reader, librarian")]
        public IActionResult Details(int pieceId)
        {
            try
            {
                var pieceDto = pieceService.GetPiece(pieceId);
                return pieceDto == null ? NotFound($"Nie znaleziono egzemplarza o ID {pieceId}.") : Ok(pieceDto);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        /// <summary>
        /// Creates a new physical copy for a given publication title (<c>POST /api/pieces</c>).
        /// </summary>
        /// <remarks>
        /// Restricted to users with the <c>librarian</c> role. If the optional <paramref name="titleId"/> query parameter is provided, it overrides <see cref="CreatePieceDTO.TitleId"/> in the request body.
        /// </remarks>
        /// <param name="titleId">Optional query parameter specifying the parent title identifier.</param>
        /// <param name="createPieceDto">The <see cref="CreatePieceDTO"/> payload containing the new copy's state and title reference.</param>
        /// <returns>An <see cref="IActionResult"/> pointing to the newly created resource along with its <see cref="PieceDTO"/> representation.</returns>
        /// <response code="201">Physical copy successfully created; returns the created <see cref="PieceDTO"/> and <c>Location</c> header.</response>
        /// <response code="400">Returned when the request body is missing, <c>TitleId</c> is invalid, or the copy state is undefined.</response>
        /// <response code="401">Returned when the user is not authenticated.</response>
        /// <response code="403">Returned when the authenticated user does not have the <c>librarian</c> role.</response>
        /// <response code="404">Returned when no title exists with the specified identifier.</response>
        /// <response code="409">Returned when a database constraint or persistence error prevents creation.</response>
        [HttpPost]
        [Authorize(Roles = "librarian")]
        public IActionResult Create([FromQuery] int? titleId, [FromBody] CreatePieceDTO? createPieceDto)
        {
            if (createPieceDto == null) return BadRequest("Dane egzemplarza są wymagane.");

            if (titleId.HasValue)
                createPieceDto.TitleId = titleId.Value;

            try
            {
                var id = pieceService.AddPiece(createPieceDto.TitleId, createPieceDto);
                if (id == 0)
                    return NotFound($"Nie znaleziono tytułu o ID {createPieceDto.TitleId}.");

                var piece = pieceService.GetPiece(id);
                return Created($"/api/pieces/{id}", piece);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
        }

        /// <summary>
        /// Updates the state of an existing physical copy identified by <paramref name="pieceId"/> (<c>PUT /api/pieces/{pieceId}</c>).
        /// </summary>
        /// <remarks>
        /// Restricted to users with the <c>librarian</c> role. Overrides <see cref="UpdatePieceDTO.PieceId"/> with the route <paramref name="pieceId"/> parameter.
        /// </remarks>
        /// <param name="pieceId">Unique identifier of the physical copy to update.</param>
        /// <param name="updatePieceDto">The <see cref="UpdatePieceDTO"/> payload containing the updated copy state.</param>
        /// <returns>An <see cref="IActionResult"/> containing the updated <see cref="PieceDTO"/> object.</returns>
        /// <response code="200">Physical copy successfully updated; returns the updated <see cref="PieceDTO"/>.</response>
        /// <response code="400">Returned when <paramref name="pieceId"/> or the request body is missing, or when validation fails.</response>
        /// <response code="401">Returned when the user is not authenticated.</response>
        /// <response code="403">Returned when the authenticated user does not have the <c>librarian</c> role.</response>
        /// <response code="404">Returned when no physical copy exists with the specified <paramref name="pieceId"/>.</response>
        /// <response code="409">Returned when a concurrency conflict or business state conflict occurs during the update.</response>
        [HttpPut("{pieceId:int?}")]
        [Authorize(Roles = "librarian")]
        public IActionResult Update(int? pieceId, [FromBody] UpdatePieceDTO? updatePieceDto)
        {
            if (pieceId == null || updatePieceDto == null) return BadRequest("Id egzemplarza oraz dane aktualizacji są wymagane.");

            try
            {
                updatePieceDto.PieceId = pieceId.Value;
                var result = pieceService.UpdatePiece(updatePieceDto);
                if (!result)
                    return NotFound($"Nie znaleziono egzemplarza o Id {pieceId.Value}.");

                var updatedPiece = pieceService.GetPiece(pieceId.Value);
                return Ok(updatedPiece);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
        }

        /// <summary>
        /// Deletes a specific physical copy from the library inventory (<c>DELETE /api/pieces/{pieceId}</c>).
        /// </summary>
        /// <remarks>
        /// Restricted to users with the <c>librarian</c> role. Deletion is blocked if the copy has associated borrowing history.
        /// </remarks>
        /// <param name="pieceId">Unique identifier of the physical copy to delete.</param>
        /// <returns>An empty <see cref="NoContentResult"/> upon successful deletion.</returns>
        /// <response code="204">Physical copy successfully deleted; no content returned.</response>
        /// <response code="400">Returned when <paramref name="pieceId"/> is missing or less than or equal to zero.</response>
        /// <response code="401">Returned when the user is not authenticated.</response>
        /// <response code="403">Returned when the authenticated user does not have the <c>librarian</c> role.</response>
        /// <response code="404">Returned when no physical copy exists with the specified <paramref name="pieceId"/>.</response>
        /// <response code="409">Returned when the copy cannot be deleted due to existing borrowing history or database constraints.</response>
        [HttpDelete("{pieceId:int?}")]
        [Authorize(Roles = "librarian")]
        public IActionResult Delete(int? pieceId)
        {
            if (pieceId == null)
                return BadRequest("Id egzemplarza jest wymagane.");

            try
            {
                var result = pieceService.DeletePiece(pieceId.Value);
                return result ? NoContent() : NotFound($"Nie znaleziono egzemplarza o ID {pieceId.Value}.");
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
        }
    }
}