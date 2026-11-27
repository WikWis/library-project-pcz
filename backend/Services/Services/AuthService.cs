using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Model;
using Services.DTOs;
using Services.Interfaces;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Services.Services
{
    /// <summary>
    /// Implementation of the authentication service (<see cref="IAuthService"/>) using ASP.NET Core Identity and JSON Web Tokens (JWT).
    /// </summary>
    public class AuthService : IAuthService
    {
        private readonly UserManager<User> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly IConfiguration _configuration;

        /// <summary>
        /// Initializes a new instance of the <see cref="AuthService"/> class.
        /// </summary>
        /// <param name="userManager">ASP.NET Core Identity manager for handling <see cref="User"/> accounts.</param>
        /// <param name="roleManager">ASP.NET Core Identity manager for handling <see cref="IdentityRole"/> assignments.</param>
        /// <param name="configuration">Application configuration provider used to read JWT settings (<c>Jwt:Key</c>, <c>Jwt:Issuer</c>, <c>Jwt:Audience</c>).</param>
        public AuthService(
            UserManager<User> userManager,
            RoleManager<IdentityRole> roleManager,
            IConfiguration configuration)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _configuration = configuration;
        }

        /// <inheritdoc />
        /// <remarks>
        /// Automatically creates the default <c>reader</c> role if it does not exist yet and assigns it to the newly registered user. 
        /// Performs a rollback (deletes the created user) if role assignment fails.
        /// </remarks>
        public async Task<IdentityResult> RegisterAsync(RegisterDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            {
                return IdentityResult.Failed(new IdentityError
                {
                    Code = "InvalidInput",
                    Description = "E-mail oraz hasło nie mogą być puste."
                });
            }

            var normalizedEmail = dto.Email.Trim();

            var existingUser = await _userManager.FindByEmailAsync(normalizedEmail);
            if (existingUser != null)
            {
                return IdentityResult.Failed(new IdentityError
                {
                    Code = "DuplicateEmail",
                    Description = "Użytkownik o podanym adresie e-mail już istnieje."
                });
            }

            // Fallback in case the role was not pre-created by the seeder
            if (!await _roleManager.RoleExistsAsync("reader"))
            {
                await _roleManager.CreateAsync(new IdentityRole("reader"));
            }

            var user = new User
            {
                UserName = normalizedEmail,
                Email = normalizedEmail
            };

            var createResult = await _userManager.CreateAsync(user, dto.Password);
            if (!createResult.Succeeded)
            {
                return createResult;
            }

            var roleResult = await _userManager.AddToRoleAsync(user, "reader");
            if (!roleResult.Succeeded)
            {
                // Roll back user creation if role assignment fails
                await _userManager.DeleteAsync(user);
                return roleResult;
            }

            return IdentityResult.Success;
        }

        /// <inheritdoc />
        /// <exception cref="InvalidOperationException">Thrown when the user account is temporarily locked out or JWT configuration is invalid.</exception>
        public async Task<AuthResponseDto?> LoginAsync(LoginDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            {
                return null;
            }

            var user = await _userManager.FindByEmailAsync(dto.Email.Trim());
            if (user == null)
            {
                return null;
            }

            // Check if the account is locked out
            if (await _userManager.IsLockedOutAsync(user))
            {
                throw new InvalidOperationException("Konto jest tymczasowo zablokowane.");
            }

            var isPasswordValid = await _userManager.CheckPasswordAsync(user, dto.Password);
            if (!isPasswordValid)
            {
                return null;
            }

            var roles = await _userManager.GetRolesAsync(user);
            var token = GenerateJwtToken(user, roles);

            return new AuthResponseDto
            {
                Token = token,
                Email = user.Email!,
                Roles = roles
            };
        }

        /// <summary>
        /// Generates a signed HMAC-SHA256 JWT token valid for 3 hours containing the user's ID, email, JTI, and role claims.
        /// </summary>
        /// <param name="user">The authenticated <see cref="User"/> entity.</param>
        /// <param name="roles">List of role names assigned to the user.</param>
        /// <returns>A serialized JWT token string.</returns>
        /// <exception cref="InvalidOperationException">Thrown when <c>Jwt:Key</c> is missing or shorter than 32 bytes.</exception>
        private string GenerateJwtToken(User user, IList<string> roles)
        {
            var jwtKey = _configuration["Jwt:Key"];
            if (string.IsNullOrWhiteSpace(jwtKey) || Encoding.UTF8.GetByteCount(jwtKey) < 32)
            {
                throw new InvalidOperationException("Brak poprawnej konfiguracji klucza Jwt:Key (wymagane minimum 32 znaki).");
            }

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id),
                new Claim(ClaimTypes.Email, user.Email!),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            foreach (var role in roles)
            {
                claims.Add(new Claim(ClaimTypes.Role, role));
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(3),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}