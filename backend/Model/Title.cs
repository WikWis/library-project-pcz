using System;
using System.Collections.Generic;
using System.Text;

namespace Model
{
    /// <summary>
    /// Represents a book or publication title in the system database.
    /// </summary>
    public class Title
    {
        /// <summary>
        /// Unique identifier of the title (primary key).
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
        /// International Standard Book Number (ISBN) of the book.
        /// </summary>
        public string ISBN { get; set; } = string.Empty;

        /// <summary>
        /// List of literary genres assigned to the title.
        /// </summary>
        /// <remarks>
        /// The required storage format is a slash-delimited string: <c>genreA/genreB/.../genreX</c>.
        /// </remarks>
        public string Genres { get; set; } = string.Empty;

        /// <summary>
        /// Foreign key referencing the publisher of the publication. Optional value.
        /// </summary>
        public int? PublisherId { get; set; }

        /// <summary>
        /// Navigation property representing the <see cref="Publisher"/> associated with this title.
        /// </summary>
        public virtual Publisher? Publisher { get; set; }

        /// <summary>
        /// Collection of <see cref="Author"/> entities assigned to this publication (many-to-many relationship).
        /// </summary>
        public virtual ICollection<Author> Authors { get; set; } = [];
    }
}