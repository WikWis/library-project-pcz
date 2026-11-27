using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Model;

namespace DAL
{
    /// <summary>
    /// Helper class responsible for seeding default roles and the initial administrator/librarian account in the database.
    /// </summary>
    /// <remarks>
    /// Existing roles and users are not overwritten.
    /// </remarks>
    public static class RoleAndUserSeeder
    {
        /// <summary>
        /// Asynchronously creates the required system roles (<c>librarian</c>, <c>reader</c>) and the default librarian account if they do not already exist.
        /// </summary>
        /// <param name="serviceProvider">The dependency injection container (<see cref="IServiceProvider"/>) used to resolve <see cref="RoleManager{TRole}"/> and <see cref="UserManager{TUser}"/> services.</param>
        /// <returns>A <see cref="Task"/> representing the asynchronous data seeding operation.</returns>
        /// <remarks>
        /// Default login credentials for the initial account in the development/Docker environment:
        /// <list type="bullet">
        ///   <item><description><b>Login / Email:</b> <c>librarian@library.local</c></description></item>
        ///   <item><description><b>Password:</b> <c>Librarian123!</c></description></item>
        ///   <item><description><b>Assigned Role:</b> <c>librarian</c></description></item>
        /// </list>
        /// </remarks>
        /// <exception cref="InvalidOperationException">Thrown by <c>GetRequiredService</c> if ASP.NET Core Identity services are not registered in the DI container.</exception>
        public static async Task SeedAsync(IServiceProvider serviceProvider)
        {
            var roleManager = serviceProvider.GetRequiredService<RoleManager<IdentityRole>>();
            var userManager = serviceProvider.GetRequiredService<UserManager<User>>();

            string[] roles = { "librarian", "reader" };

            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new IdentityRole(role));
                }
            }

            // Initial librarian account in Docker
            var librarianEmail = "librarian@library.local";
            if (await userManager.FindByEmailAsync(librarianEmail) == null)
            {
                var librarian = new User
                {
                    UserName = librarianEmail,
                    Email = librarianEmail,
                    EmailConfirmed = true
                };

                var result = await userManager.CreateAsync(librarian, "Librarian123!");
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(librarian, "librarian");
                }
            }
        }
    }
}