import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { FilmDto, ScheduleDto } from '../films/dto/films.dto';
import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';
import { FilmsRepository } from './films.repository';

const UUID_PATTERN = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;

@Injectable()
export class FilmsTypeOrmRepository implements FilmsRepository {
  constructor(
    @InjectRepository(Film)
    private readonly films: Repository<Film>,
    @InjectRepository(Schedule)
    private readonly schedules: Repository<Schedule>,
  ) {}

  async findAll(): Promise<FilmDto[]> {
    const films = await this.films.find();
    return films.map((film) => this.toFilmDto(film));
  }

  async findScheduleByFilmId(id: string): Promise<ScheduleDto[] | null> {
    if (!this.isUuid(id)) {
      return null;
    }
    const film = await this.films.findOne({
      where: { id },
      relations: { schedule: true },
      order: { schedule: { daytime: 'ASC' } },
    });
    if (!film) {
      return null;
    }
    return film.schedule.map((session) => this.toScheduleDto(session));
  }

  async findSession(
    filmId: string,
    sessionId: string,
  ): Promise<ScheduleDto | null> {
    if (!this.isUuid(filmId) || !this.isUuid(sessionId)) {
      return null;
    }
    const session = await this.schedules.findOneBy({ id: sessionId, filmId });
    return session ? this.toScheduleDto(session) : null;
  }

  async takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean> {
    return this.updateTaken(filmId, sessionId, (taken) =>
      seats.some((seat) => taken.includes(seat)) ? null : [...taken, ...seats],
    );
  }

  async releaseSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<void> {
    await this.updateTaken(filmId, sessionId, (taken) =>
      taken.filter((seat) => !seats.includes(seat)),
    );
  }

  private updateTaken(
    filmId: string,
    sessionId: string,
    change: (taken: string[]) => string[] | null,
  ): Promise<boolean> {
    return this.schedules.manager.transaction(async (manager) => {
      const session = await manager.findOne(Schedule, {
        where: { id: sessionId, filmId },
        lock: { mode: 'pessimistic_write' },
      });
      const taken = session && change(session.taken);
      if (!taken) {
        return false;
      }
      await manager.update(Schedule, { id: sessionId }, { taken });
      return true;
    });
  }

  private isUuid(value: string): boolean {
    return UUID_PATTERN.test(value);
  }

  private toFilmDto(film: Film): FilmDto {
    return {
      id: film.id,
      rating: film.rating,
      director: film.director,
      tags: film.tags,
      title: film.title,
      about: film.about,
      description: film.description,
      image: film.image,
      cover: film.cover,
    };
  }

  private toScheduleDto(session: Schedule): ScheduleDto {
    return {
      id: session.id,
      daytime: session.daytime,
      hall: session.hall,
      rows: session.rows,
      seats: session.seats,
      price: session.price,
      taken: session.taken,
    };
  }
}
