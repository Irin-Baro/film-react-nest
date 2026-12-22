import { Inject, Injectable } from '@nestjs/common';
import { Connection, HydratedDocument, Model } from 'mongoose';

import { FilmDto, ScheduleDto } from '../films/dto/films.dto';
import { DATABASE_CONNECTION } from './database.provider';
import { FilmEntity, FilmSchema } from './film.schema';

type FilmDocument = HydratedDocument<FilmEntity>;

@Injectable()
export class FilmsRepository {
  private readonly filmModel: Model<FilmEntity>;

  constructor(@Inject(DATABASE_CONNECTION) connection: Connection) {
    this.filmModel = connection.model<FilmEntity>('Film', FilmSchema);
  }

  private toFilmDto(film: FilmDocument): FilmDto {
    return {
      id: film.id,
      rating: film.rating,
      director: film.director,
      tags: [...film.tags],
      title: film.title,
      about: film.about,
      description: film.description,
      image: film.image,
      cover: film.cover,
    };
  }

  private toScheduleDto(session: ScheduleDto): ScheduleDto {
    return {
      id: session.id,
      daytime: session.daytime,
      hall: session.hall,
      rows: session.rows,
      seats: session.seats,
      price: session.price,
      taken: [...session.taken],
    };
  }

  async findAll(): Promise<FilmDto[]> {
    const films = await this.filmModel.find({}, { schedule: 0 }).exec();
    return films.map((film) => this.toFilmDto(film));
  }

  async findScheduleByFilmId(id: string): Promise<ScheduleDto[] | null> {
    const film = await this.filmModel.findOne({ id }).exec();
    if (!film) {
      return null;
    }
    return film.schedule.map((session) => this.toScheduleDto(session));
  }

  async findSession(
    filmId: string,
    sessionId: string,
  ): Promise<ScheduleDto | null> {
    const film = await this.filmModel
      .findOne({ id: filmId, 'schedule.id': sessionId }, { 'schedule.$': 1 })
      .exec();
    if (!film) {
      return null;
    }
    return this.toScheduleDto(film.schedule[0]);
  }

  async takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean> {
    const result = await this.filmModel
      .updateOne(
        {
          id: filmId,
          schedule: { $elemMatch: { id: sessionId, taken: { $nin: seats } } },
        },
        { $push: { 'schedule.$.taken': { $each: seats } } },
      )
      .exec();
    return result.modifiedCount === 1;
  }

  async releaseSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<void> {
    await this.filmModel
      .updateOne(
        { id: filmId, 'schedule.id': sessionId },
        { $pullAll: { 'schedule.$.taken': seats } },
      )
      .exec();
  }
}
