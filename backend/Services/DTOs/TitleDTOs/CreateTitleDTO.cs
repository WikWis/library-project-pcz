using services.DTOs.AuthorDTOs;
using services.DTOs.PublisherDTOs;
using System;
using System.Collections.Generic;
using System.Text;
using System.ComponentModel.DataAnnotations;

namespace Services.DTOs.TitleDTOs
{
    /// <summary>
    /// DTO used when requesting the creation of a new title.
    /// </summary>
    /// <remarks>
    /// Contains validation attributes verifying input data correctness prior to persistence.
    /// </remarks>
    public class CreateTitleDTO
    {
        /// <summary>
        /// Full name (title) of the new publication.
        /// </summary>
        /// <remarks>Required field. Length must be between 1 and 100 characters.</remarks>
        [Required(ErrorMessage = "Tytuł jest wymagany.")]
        [StringLength(100, MinimumLength = 1, ErrorMessage = "Tytuł musi mieć od 1 do 100 znaków.")]
        [Display(Name = "Tytuł")]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Publication release date.
        /// </summary>
        /// <remarks>Required field.</remarks>
        [Required(ErrorMessage = "Data publikacji jest wymagana.")]
        [Display(Name = "Data wydania")]
        public DateOnly DateOfPublishing { get; set; }

        /// <summary>
        /// International Standard Book Number (ISBN).
        /// </summary>
        /// <remarks>Required field. Must consist strictly of digits (10 to 13 characters, without hyphens).</remarks>
        [Required(ErrorMessage = "Numer ISBN jest wymagany.")]
        [RegularExpression(@"^\d{10,13}$", ErrorMessage = "ISBN musi składać się wyłącznie z cyfr (od 10 do 13).")]
        [Display(Name = "ISBN")]
        public string ISBN { get; set; } = string.Empty;

        /// <summary>
        /// List of literary genres assigned to the publication.
        /// </summary>
        /// <remarks>At least one element is required. In the persistence layer, the list is joined into a <c>genreA/genreB/.../genreX</c> string.</remarks>
        [MinLength(1, ErrorMessage = "Musisz podać przynajmniej jeden gatunek.")]
        [Display(Name = "Gatunki")]
        public IList<string> Genres { get; set; } = [];

        /// <summary>
        /// List of authors assigned to the new publication.
        /// </summary>
        /// <remarks>A title must have at least one author (<see cref="AuthorLookupDTO"/>).</remarks>
        [MinLength(1, ErrorMessage = "Tytuł musi posiadać co najmniej 1 autora.")]
        [Display(Name = "Autorzy")]
        public IList<AuthorLookupDTO> Authors { get; set; } = [];

        /// <summary>
        /// Publisher object (<see cref="PublisherLookupDTO"/>) assigned to the new publication.
        /// </summary>
        /// <remarks>Required field.</remarks>
        [Required(ErrorMessage = "Wydawca jest wymagany.")]
        [Display(Name = "Wydawca")]
        public PublisherLookupDTO? Publisher { get; set; }
    }
}