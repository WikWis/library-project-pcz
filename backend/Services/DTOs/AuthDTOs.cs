using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Services.DTOs
{
    /// <summary>
    /// DTO used when registering a new user account.
    /// </summary>
    /// <remarks>
    /// Data is sent by the client when creating a new <see cref="Model.User"/> account in ASP.NET Core Identity.
    /// </remarks>
    public class RegisterDto
    {
        /// <summary>
        /// Email address of the new user (also serves as the login username).
        /// </summary>
        /// <remarks>Required field. Must be a valid email address format.</remarks>
        [Required(ErrorMessage = "Adres e-mail jest wymagany.")]
        [EmailAddress(ErrorMessage = "Nieprawidłowy format adresu e-mail.")]
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// User password in plain text (hashed on the server side before saving to the database).
        /// </summary>
        /// <remarks>Required field. Must be at least 8 characters long.</remarks>
        [Required(ErrorMessage = "Hasło jest wymagane.")]
        [MinLength(8, ErrorMessage = "Hasło musi mieć co najmniej 8 znaków.")]
        public string Password { get; set; } = string.Empty;
    }

    /// <summary>
    /// DTO containing the credentials required to log in a user.
    /// </summary>
    public class LoginDto
    {
        /// <summary>
        /// Email address of the registered user.
        /// </summary>
        /// <remarks>Required field. Must be a valid email address format.</remarks>
        [Required(ErrorMessage = "Adres e-mail jest wymagany.")]
        [EmailAddress(ErrorMessage = "Nieprawidłowy format adresu e-mail.")]
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// User password verified during login.
        /// </summary>
        /// <remarks>Required field.</remarks>
        [Required(ErrorMessage = "Hasło jest wymagane.")]
        public string Password { get; set; } = string.Empty;
    }

    /// <summary>
    /// DTO returned by the API upon successful registration or login.
    /// </summary>
    /// <remarks>
    /// Contains the authentication token and basic user session information used by the frontend layer.
    /// </remarks>
    public class AuthResponseDto
    {
        /// <summary>
        /// Generated JSON Web Token (JWT) for authentication.
        /// </summary>
        /// <remarks>
        /// The client should attach this token to subsequent HTTP requests in the header: <c>Authorization: Bearer {Token}</c>.
        /// </remarks>
        public string Token { get; set; } = string.Empty;

        /// <summary>
        /// Email address of the authenticated user.
        /// </summary>
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// List of system roles assigned to the user.
        /// </summary>
        public IList<string> Roles { get; set; } = new List<string>();
    }
}