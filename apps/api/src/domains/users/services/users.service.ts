import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from '../repositories/users.repository';

@Injectable()
export class UsersService {
  constructor(private usersRepository: UsersRepository) {}

  async findAll(
    page: number,
    limit: number,
    search?: string,
    role?: 'USER' | 'ADMIN' | 'SUPER_ADMIN',
  ) {
    const [users, total] = await this.usersRepository.findAll(page, limit, search, role);
    return {
      users,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByFirebaseUid(firebaseUid: string) {
    return this.usersRepository.findByFirebaseUid(firebaseUid);
  }

  async getUserActivity(id: string) {
    await this.findOne(id);
    const viewers = await this.usersRepository.findViewersByUserId(id);
    return {
      viewers: viewers.map((v) => ({
        id: v.id,
        webinarId: v.webinarId,
        webinar: v.webinar,
        watchChoice: v.watchChoice,
        createdAt: v.createdAt,
        eventCount: v._count.events,
      })),
    };
  }

  async updateRole(id: string, role: 'USER' | 'ADMIN' | 'SUPER_ADMIN') {
    await this.findOne(id);
    return this.usersRepository.updateRole(id, role);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.usersRepository.delete(id);
  }
}
