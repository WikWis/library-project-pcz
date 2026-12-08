using Microsoft.AspNetCore.Mvc;
using Services.DTOs;
using Services.Interfaces;

namespace main.Controllers
{
    /// <summary>
    /// REST API controller responsible for user registration and authentication under the <c>/api/auth</c> endpoint.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly ILogger<AuthController> _logger;

        /// <summary>
        /// Initializes a new instance of the <see cref="AuthController"/> class.
        /// </summary>
        /// <param name="authService">Authentication service (<see cref="IAuthService"/>) handling registration and token generation.</param>
        /// <param name="logger">Logger instance for recording authentication errors and diagnostic events.</param>
        public AuthController(IAuthService authService, ILogger<AuthController> logger)
        {
            _authService = authService;
            _logger = logger;
        }

        /// <summary>
        /// Registers a new reader account in the system (<c>POST /api/auth/register</c>).
        /// </summary>
        /// <param name="dto">The <see cref="RegisterDto"/> payload containing the new user's email address and password.</param>
        /// <returns>An <see cref="IActionResult"/> indicating registration success or returning validation errors.</returns>
        /// <response code="201">User account successfully created and assigned the default <c>reader</c> role.</response>
        /// <response code="400">Returned when input validation fails, the email is already taken, or Identity password requirements are not met.</response>
        /// <response code="500">Returned when an unexpected internal server error occurs during registration.</response>
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            try
            {
                var result = await _authService.RegisterAsync(dto);

                if (!result.Succeeded)
                {
                    return BadRequest(new
                    {
                        Message = "Rejestracja nie powiodła się.",
                        Errors = result.Errors.Select(e => new { e.Code, e.Description })
                    });
                }

                return StatusCode(StatusCodes.Status201Created, new
                {
                    Message = "Rejestracja zakończona sukcesem."
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Błąd podczas rejestracji użytkownika {Email}", dto?.Email);
                return StatusCode(StatusCodes.Status500InternalServerError, new
                {
                    Message = "Wystąpił wewnętrzny błąd serwera podczas rejestracji."
                });
            }
        }

        /// <summary>
        /// Authenticates an existing user and issues a JWT access token (<c>POST /api/auth/login</c>).
        /// </summary>
        /// <param name="dto">The <see cref="LoginDto"/> payload containing the user's email and password.</param>
        /// <returns>An <see cref="IActionResult"/> containing the <see cref="AuthResponseDto"/> with the JWT token, or an error status.</returns>
        /// <response code="200">Authentication succeeded; returns the <see cref="AuthResponseDto"/> containing the JWT token, email, and roles.</response>
        /// <response code="401">Returned when the provided email or password is invalid.</response>
        /// <response code="403">Returned when the user account is temporarily locked out.</response>
        /// <response code="500">Returned when an unexpected internal server error or JWT configuration issue occurs.</response>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            try
            {
                var response = await _authService.LoginAsync(dto);

                if (response == null)
                {
                    return Unauthorized(new
                    {
                        Message = "Nieprawidłowy email lub hasło."
                    });
                }

                return Ok(response);
            }
            catch (InvalidOperationException ex) when (ex.Message.Contains("zablokowane"))
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    Message = ex.Message
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Błąd podczas logowania użytkownika {Email}", dto?.Email);
                return StatusCode(StatusCodes.Status500InternalServerError, new
                {
                    Message = "Wystąpił wewnętrzny błąd serwera podczas logowania."
                });
            }
        }
    }
}