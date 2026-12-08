using AutoMapper;
using Model;
using Services.DTOs.PieceDTOs;
using System;
using System.Collections.Generic;
using System.Text;

namespace Services.Mapping
{
    /// <summary>
    /// AutoMapper profile defining object-to-object mapping configurations between the <see cref="Piece"/> entity and its corresponding DTOs.
    /// </summary>
    public class PieceProfile : Profile
    {
        /// <summary>
        /// Initializes a new instance of the <see cref="PieceProfile"/> class and configures mapping rules for physical copy models.
        /// </summary>
        /// <remarks>
        /// Flattens <see cref="Title.TitleId"/> into <see cref="PieceDTO.TitleId"/> and <see cref="PieceLookupDTO.TitleId"/> (defaulting to <c>0</c> when <see cref="Piece.Title"/> is <see langword="null"/>). 
        /// Navigation properties (<see cref="Piece.Title"/>, <see cref="Piece.BorrowingHistory"/>) and primary keys are ignored during write mappings (<see cref="CreatePieceDTO"/>, <see cref="UpdatePieceDTO"/>).
        /// </remarks>
        public PieceProfile()
        {
            CreateMap<Piece, PieceDTO>()
                .ForMember(d => d.PieceId, o => o
                    .MapFrom(s => s.PieceId))
                .ForMember(d => d.TitleId, o => o
                    .MapFrom(s => s.Title != null
                        ? s.Title.TitleId
                        : 0))
                .ForMember(d => d.BorrowingHistory, o => o
                    .MapFrom(s => s.BorrowingHistory));

            CreateMap<Piece, PieceLookupDTO>()
                .ForMember(d => d.PieceId, o => o
                    .MapFrom(s => s.PieceId))
                .ForMember(d => d.TitleId, o => o
                    .MapFrom(s => s.Title != null
                        ? s.Title.TitleId
                        : 0));

            CreateMap<CreatePieceDTO, Piece>()
                .ForMember(d => d.PieceId, o => o.Ignore())
                .ForMember(d => d.Title, o => o.Ignore())
                .ForMember(d => d.BorrowingHistory, o => o.Ignore());

            CreateMap<UpdatePieceDTO, Piece>()
                .ForMember(d => d.PieceId, o => o.Ignore())
                .ForMember(d => d.Title, o => o.Ignore())
                .ForMember(d => d.BorrowingHistory, o => o.Ignore());
        }
    }
}