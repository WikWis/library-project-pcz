using AutoMapper;
using Model;
using Services.DTOs.TitleDTOs;

namespace Services.Mapping;

/// <summary>
/// AutoMapper profile defining object-to-object mapping configurations between the <see cref="Title"/> entity and its corresponding DTOs.
/// </summary>
public class TitleProfile : Profile
{
    /// <summary>
    /// Initializes a new instance of the <see cref="TitleProfile"/> class and configures mapping rules for title models.
    /// </summary>
    /// <remarks>
    /// Handles bidirectional conversion of literary genres between the slash-delimited string format (<c>genreA/genreB/...</c>) 
    /// stored in <see cref="Title.Genres"/> and the <see cref="IList{T}"/> collection used in DTOs. 
    /// Navigation properties and foreign keys are ignored during write mappings (<see cref="CreateTitleDTO"/>, <see cref="UpdateTitleDTO"/>) 
    /// as they are managed explicitly in the service layer.
    /// </remarks>
    public TitleProfile()
    {
        CreateMap<Title, TitleLookupDTO>()
            .ForMember(g => g.Genres, o => o
                .MapFrom(s => string.IsNullOrWhiteSpace(s.Genres)
                    ? new List<string>()
                    : s.Genres.Split('/', StringSplitOptions.RemoveEmptyEntries)
                    .ToList()));

        CreateMap<Title, TitleDTO>()
            .ForMember(g => g.Genres, o => o
                .MapFrom(s => string.IsNullOrWhiteSpace(s.Genres)
                    ? new List<string>()
                    : s.Genres.Split('/', StringSplitOptions.RemoveEmptyEntries)
                        .ToList()));

        CreateMap<CreateTitleDTO, Title>()
            .ForMember(d => d.TitleId, o => o.Ignore())
            .ForMember(d => d.PublisherId, o => o.Ignore())
            .ForMember(d => d.Genres, o => o
                .MapFrom(s => s.Genres != null && s.Genres.Any()
                    ? string.Join("/", s.Genres.Select(g => g.Trim()))
                    : string.Empty))
            .ForMember(d => d.Authors, o => o.Ignore())
            .ForMember(d => d.Publisher, o => o.Ignore());

        CreateMap<UpdateTitleDTO, Title>()
            .ForMember(d => d.TitleId, o => o.Ignore())
            .ForMember(d => d.PublisherId, o => o.Ignore())
            .ForMember(d => d.Genres, o => o
                .MapFrom(s => s.Genres != null && s.Genres.Any()
                ? string.Join("/", s.Genres.Select(g => g.Trim()))
                : string.Empty))
            .ForMember(d => d.Authors, o => o.Ignore())
            .ForMember(d => d.Publisher, o => o.Ignore());
    }
}