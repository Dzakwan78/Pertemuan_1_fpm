import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { AssignRoleDto } from './dto/assign-role.dto.js';
import { User } from './entities/user.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { UserRole } from '../roles/entities/user-role.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
  ) {}

  create(createUserDto: CreateUserDto) {
    return 'This action adds a new user';
  }

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  async assignRole(userId: string, assignRoleDto: AssignRoleDto) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const role = await this.roleRepository.findOneBy({
      id: assignRoleDto.role,
    });
    if (!role) {
      throw new NotFoundException('Role tidak ditemukan');
    }

    const exists = await this.userRoleRepository.findOneBy({
      userId: user.id,
      roleId: role.id,
    });
    if (exists) {
      throw new ConflictException('User sudah memiliki role tersebut');
    }

    await this.userRoleRepository.save(
      this.userRoleRepository.create({ userId: user.id, roleId: role.id }),
    );

    return {
      message: `Role "${role.name}" berhasil ditetapkan kepada user "${user.username}"`,
    };
  }
}