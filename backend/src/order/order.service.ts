import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { ListResponseDto } from '../common/list-response.dto';
import { FilmsRepository } from '../repository/films.repository';
import { CreateOrderDto, OrderResultDto, TicketDto } from './dto/order.dto';

interface SessionBooking {
  film: string;
  session: string;
  seats: string[];
  tickets: TicketDto[];
}

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async create(
    order: CreateOrderDto,
  ): Promise<ListResponseDto<OrderResultDto>> {
    const bookings = this.groupBySession(this.validateTickets(order));
    const items: OrderResultDto[] = [];

    for (const booking of bookings) {
      items.push(...(await this.prepareTickets(booking)));
    }

    const booked: SessionBooking[] = [];
    for (const booking of bookings) {
      const isTaken = await this.filmsRepository.takeSeats(
        booking.film,
        booking.session,
        booking.seats,
      );
      if (!isTaken) {
        await this.rollback(booked);
        throw new BadRequestException(
          `Места ${booking.seats.join(', ')} на сеансе ${booking.session} уже заняты`,
        );
      }
      booked.push(booking);
    }

    return { total: items.length, items };
  }

  private validateTickets(order: CreateOrderDto): TicketDto[] {
    if (!order || !Array.isArray(order.tickets) || !order.tickets.length) {
      throw new BadRequestException(
        'Заказ должен содержать хотя бы один билет',
      );
    }
    for (const ticket of order.tickets) {
      if (
        !ticket ||
        typeof ticket.film !== 'string' ||
        typeof ticket.session !== 'string' ||
        !Number.isInteger(ticket.row) ||
        !Number.isInteger(ticket.seat)
      ) {
        throw new BadRequestException(
          'У каждого билета должны быть film, session, row и seat',
        );
      }
    }
    return order.tickets;
  }

  private groupBySession(tickets: TicketDto[]): SessionBooking[] {
    const bookings = new Map<string, SessionBooking>();
    for (const ticket of tickets) {
      const key = `${ticket.film}:${ticket.session}`;
      const booking = bookings.get(key) ?? {
        film: ticket.film,
        session: ticket.session,
        seats: [],
        tickets: [],
      };
      const seat = `${ticket.row}:${ticket.seat}`;
      if (booking.seats.includes(seat)) {
        throw new BadRequestException(`Место ${seat} указано в заказе дважды`);
      }
      booking.seats.push(seat);
      booking.tickets.push(ticket);
      bookings.set(key, booking);
    }
    return [...bookings.values()];
  }

  private async prepareTickets(
    booking: SessionBooking,
  ): Promise<OrderResultDto[]> {
    const session = await this.filmsRepository.findSession(
      booking.film,
      booking.session,
    );
    if (!session) {
      throw new BadRequestException(
        `Сеанс ${booking.session} фильма ${booking.film} не найден`,
      );
    }
    return booking.tickets.map((ticket) => {
      const seat = `${ticket.row}:${ticket.seat}`;
      if (
        ticket.row < 1 ||
        ticket.row > session.rows ||
        ticket.seat < 1 ||
        ticket.seat > session.seats
      ) {
        throw new BadRequestException(`Места ${seat} нет в зале`);
      }
      if (session.taken.includes(seat)) {
        throw new BadRequestException(`Место ${seat} уже занято`);
      }
      return {
        id: randomUUID(),
        film: booking.film,
        session: booking.session,
        daytime: session.daytime,
        row: ticket.row,
        seat: ticket.seat,
        price: session.price,
      };
    });
  }

  private async rollback(bookings: SessionBooking[]): Promise<void> {
    for (const booking of bookings) {
      await this.filmsRepository.releaseSeats(
        booking.film,
        booking.session,
        booking.seats,
      );
    }
  }
}
