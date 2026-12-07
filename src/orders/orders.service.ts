import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { Order } from './entities/order.entity.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { Book } from '../books/entities/book.entity.js';
import { OrderItem } from '../order_items/entities/order_item.entity.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    private readonly dataSource: DataSource,
  ) {}

  // Fungsi untuk menambahkan order baru (dalam satu transaksi)
  async create(createOrderDto: CreateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      const customer = await manager.findOne(Customer, {
        where: { id: createOrderDto.customerId },
      });

      if (!customer) {
        throw new NotFoundException('Customer tidak ditemukan');
      }

      // Gabungkan item dengan buku yang sama
      const qtyByBook = new Map<string, number>();
      for (const item of createOrderDto.items) {
        qtyByBook.set(
          item.bookId,
          (qtyByBook.get(item.bookId) ?? 0) + item.quantity,
        );
      }

      const order = await manager.save(
        manager.create(Order, {
          customer,
          orderNumber: `ORD-${Date.now()}`,
          status: 'pending',
          totalAmount: 0,
        }),
      );

      let total = 0;

      // Diurutkan agar urutan penguncian selalu sama (mencegah deadlock)
      for (const bookId of [...qtyByBook.keys()].sort()) {
        const quantity = qtyByBook.get(bookId)!;

        const book = await manager.findOne(Book, {
          where: { id: bookId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!book) {
          throw new NotFoundException(`Buku #${bookId} tidak ditemukan.`);
        }
        if (!book.isAvailable) {
          throw new BadRequestException(
            `Buku "${book.title}" sedang tidak tersedia.`,
          );
        }
        if (book.stock < quantity) {
          throw new BadRequestException(
            `Stok buku "${book.title}" tidak cukup. Tersisa ${book.stock}, diminta ${quantity}.`,
          );
        }

        book.stock -= quantity;
        await manager.save(book);

        const price = Number(book.price);
        const subtotal = price * quantity;
        total += subtotal;

        await manager.save(
          manager.create(OrderItem, { order, book, quantity, price, subtotal }),
        );
      }

      order.totalAmount = total;
      return manager.save(order);
    });
  }

  findAll() {
    return `This action returns all orders`;
  }

  findOne(id: number) {
    return `This action returns a #${id} order`;
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
}