import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { ListResponseDto } from '../common/list-response.dto';
import { CreateOrderDto, OrderResultDto } from './dto/order.dto';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

const order: CreateOrderDto = {
  email: 'user@example.com',
  phone: '+79990000000',
  tickets: [
    {
      film: 'film-1',
      session: 'session-1',
      daytime: '2024-06-28T10:00:53+03:00',
      row: 1,
      seat: 2,
      price: 350,
    },
  ],
};

const orderResult: ListResponseDto<OrderResultDto> = {
  total: 1,
  items: [{ id: 'ticket-1', ...order.tickets[0] }],
};

describe('OrderController', () => {
  let controller: OrderController;
  const orderService = { create: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: orderService }],
    }).compile();

    controller = moduleRef.get(OrderController);
  });

  describe('create', () => {
    it('передаёт заказ сервису и возвращает оформленные билеты', async () => {
      orderService.create.mockResolvedValue(orderResult);

      await expect(controller.create(order)).resolves.toEqual(orderResult);
      expect(orderService.create).toHaveBeenCalledTimes(1);
      expect(orderService.create).toHaveBeenCalledWith(order);
    });

    it('передаёт дальше ошибку, если место уже занято', async () => {
      const error = new BadRequestException('Место 1:2 уже занято');
      orderService.create.mockRejectedValue(error);

      await expect(controller.create(order)).rejects.toBe(error);
    });
  });
});
