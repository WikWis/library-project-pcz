using Microsoft.AspNetCore.Identity;
using Services.DTOs;
using System;
using System.Collections.Generic;
using System.Text;

namespace Services.Interfaces
{
    /// <summary>
    /// Business service contract responsible for user registration, authentication, and token generation.
    /// </summary>
    public interface IAuthService
    {
        /// <summary>
        /// Registers a new user account in the system using ASP.NET Core Identity.
        /// </summary>
        /// <param name="dto">A <see cref="RegisterDto"/> object containing the new user's email address and password.</param>
        /// <returns>
        /// A task representing the asynchronous operation, returning an <see cref="IdentityResult"/> 
        /// indicating whether the account creation succeeded or failed with validation errors.
        /// </returns>
        Task<IdentityResult> RegisterAsync(RegisterDto dto);

        /// <summary>
        /// Authenticates a user with the provided credentials and generates a JWT access token.
        /// </summary>
        /// <param name="dto">A <see cref="LoginDto"/> object containing the user's email address and password.</param>
        /// <returns>
        /// A task representing the asynchronous operation, returning an <see cref="AuthResponseDto"/> containing the JWT token, 
        /// email, and assigned roles if authentication succeeds; otherwise, <see langword="null"/>.
        /// </returns>
        Task<AuthResponseDto?> LoginAsync(LoginDto dto);
    }
}