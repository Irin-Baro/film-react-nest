import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { ListResponseDto } from '../common/list-response.dto';
import { FilmDto, ScheduleDto } from './dto/films.dto';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

const films: ListResponseDto<FilmDto> = {
  total: 1,
  items: [
    {
      id: 'film-1',
      rating: 8.1,
      director: 'Амелия Хьюз',
      tags: ['Рекомендуемые'],
      title: 'Сон в летний день',
      about: 'Краткое описание',
      description: 'Полное описание',
      image: '/bg1s.jpg',
      cover: '/bg1c.jpg',
    },
  ],
};

const schedule: ListResponseDto<ScheduleDto> = {
  total: 1,
  items: [
    {
      id: 'session-1',
      daytime: '2024-06-28T10:00:53+03:00',
      hall: 1,
      rows: 5,
      seats: 10,
      price: 350,
      taken: ['1:2'],
    },
  ],
};

describe('FilmsController', () => {
  let controller: FilmsController;
  const filmsService = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: filmsService }],
    }).compile();

    controller = moduleRef.get(FilmsController);
  });

  describe('findAll', () => {
    it('возвращает список фильмов, полученный от сервиса', async () => {
      filmsService.findAll.mockResolvedValue(films);

      await expect(controller.findAll()).resolves.toEqual(films);
      expect(filmsService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findSchedule', () => {
    it('запрашивает расписание по id фильма и возвращает его', async () => {
      filmsService.findSchedule.mockResolvedValue(schedule);

      await expect(controller.findSchedule('film-1')).resolves.toEqual(
        schedule,
      );
      expect(filmsService.findSchedule).toHaveBeenCalledTimes(1);
      expect(filmsService.findSchedule).toHaveBeenCalledWith('film-1');
    });

    it('передаёт дальше ошибку, если фильм не найден', async () => {
      const error = new NotFoundException('Фильм не найден');
      filmsService.findSchedule.mockRejectedValue(error);

      await expect(controller.findSchedule('unknown')).rejects.toBe(error);
    });
  });
});
