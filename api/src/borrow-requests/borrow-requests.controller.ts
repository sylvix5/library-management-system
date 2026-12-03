import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('borrow-requests')
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    const userId = req.user?.sub ?? req.user?.id ?? req.body?.userId;
    return this.borrowRequestsService.createFromReadingList(userId, dto);
  }

  @Get('me')
  findMine(@Req() req: any) {
    const userId = req.user?.sub ?? req.user?.id ?? req.query?.userId;
    return this.borrowRequestsService.findMine(userId);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.borrowRequestsService.findAllForStaff(req.user?.role);
  }

  @Patch(':id')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: { status: BorrowStatus; returnedAt?: string },
    @Req() req: any,
  ) {
    return this.borrowRequestsService.updateStatus(
      id,
      body.status,
      req.user?.role,
      body.returnedAt,
    );
  }
}