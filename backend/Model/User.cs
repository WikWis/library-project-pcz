using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Text;

namespace Model
{
    /// <summary>
    /// Represents a user (reader or librarian) registered in the system.
    /// </summary>
    /// <remarks>
    /// Extends the standard <see cref="IdentityUser"/> model from ASP.NET Core Identity 
    /// (inheriting properties such as ID, email address, username, and password hash) 
    /// with domain-specific library relationships.
    /// </remarks>
    public class User : IdentityUser
    {
        /// <summary>
        /// Collection of all <see cref="Borrowing"/> records associated with this user (one-to-many relationship).
        /// </summary>
        public virtual ICollection<Borrowing> Borrowings { get; set; } = new List<Borrowing>();
    }
}