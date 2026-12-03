import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  private readonly fineRatePerDay = Number(process.env.LATE_FINE_PER_DAY ?? 20);
  private readonly defaultLoanDays = Number(process.env.DEFAULT_LOAN_DAYS ?? 14);

  constructor(private readonly prisma: PrismaService) {}

  async createFromReadingList(userId: number, dto: CreateBorrowRequestDto) {
    const uniqueBookIds = [...new Set(dto.bookIds)];
    if (uniqueBookIds.length === 0) {
      throw new BadRequestException('At least one book ID is required.');
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: uniqueBookIds } },
      select: { id: true },
    });

    if (books.length !== uniqueBookIds.length) {
      throw new NotFoundException('One or more requested books were not found.');
    }

    const computedDueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + this.defaultLoanDays * 24 * 60 * 60 * 1000);

    return this.prisma.$transaction(async (tx) => {
      const created = await Promise.all(
        uniqueBookIds.map((bookId) =>
          tx.borrowRequest.create({
            data: {
              userId,
              bookId,
              status: BorrowStatus.PENDING,
              dueDate: computedDueDate,
            },
            include: {
              book: true,
            },
          }),
        ),
      );
      return created;
    });
  }

  async findAllForStaff(role?: string) {
    if (role && !['LIBRARIAN', 'ADMIN'].includes(role.toUpperCase())) {
      throw new ForbiddenException('Librarian or admin privileges required.');
    }

    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        book: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    id: number,
    status: BorrowStatus,
    actorRole?: string,
    returnedAtInput?: string,
  ) {
    if (actorRole && !['LIBRARIAN', 'ADMIN'].includes(actorRole.toUpperCase())) {
      throw new ForbiddenException(
        'Only librarians or admins can update borrow request status.',
      );
    }

    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request ${id} not found.`);
    }

    const returnedAt =
      status === BorrowStatus.RETURNED
        ? returnedAtInput
          ? new Date(returnedAtInput)
          : existing.returnedAt ?? new Date()
        : existing.returnedAt;

    const fineAmount =
      status === BorrowStatus.RETURNED
        ? calculateFine(existing.dueDate, returnedAt, this.fineRatePerDay)
        : existing.fineAmount;

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status,
        returnedAt,
        fineAmount,
      },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        book: true,
      },
    });
  }
}