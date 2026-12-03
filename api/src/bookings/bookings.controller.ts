import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBookingDto) {
    const userId = req.user?.sub ?? req.user?.id ?? req.body?.userId;
    return this.bookingsService.create(userId, dto);
  }

  @Get()
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get('me')
  findMine(@Req() req: any) {
    const userId = req.user?.sub ?? req.user?.id ?? req.query?.userId;
    return this.bookingsService.findMine(userId);
  }
}