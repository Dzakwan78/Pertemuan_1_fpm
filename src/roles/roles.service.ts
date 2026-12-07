import { ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { AssignPermissionDto } from './dto/assign-permission.dto.js';
import { Role } from './entities/role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';
import { RolePermission } from '../permissions/entities/role-permission.entity.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,

    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    const exists = await this.roleRepository.findOneBy({
      name: createRoleDto.name,
    });
    if (exists) {
      throw new ConflictException('Nama role sudah digunakan');
    }

    const role = this.roleRepository.create(createRoleDto);
    return await this.roleRepository.save(role);
  }

  findAll() {
    return this.roleRepository.find();
  }

  async findOne(id: string) {
    const role = await this.roleRepository.findOneBy({ id });
    if (!role) {
      throw new NotFoundException('Role tidak ditemukan');
    }
    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);

    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const exists = await this.roleRepository.findOneBy({
        name: updateRoleDto.name,
      });
      if (exists) {
        throw new ConflictException('Nama role sudah digunakan');
      }
    }

    Object.assign(role, updateRoleDto);
    return await this.roleRepository.save(role);
  }

  async remove(id: string) {
    const role = await this.findOne(id);
    await this.roleRepository.softRemove(role);
    return { message: `Role "${role.name}" berhasil dihapus` };
  }

  async assignPermission(
    roleId: string,
    assignPermissionDto: AssignPermissionDto,
  ) {
    const role = await this.findOne(roleId);

    const permission = await this.permissionRepository.findOneBy({
      id: assignPermissionDto.permission,
    });
    if (!permission) {
      throw new NotFoundException('Permission tidak ditemukan');
    }

    const exists = await this.rolePermissionRepository.findOneBy({
      roleId: role.id,
      permissionId: permission.id,
    });
    if (exists) {
      throw new ConflictException('Role sudah memiliki permission tersebut');
    }

    await this.rolePermissionRepository.save(
      this.rolePermissionRepository.create({
        roleId: role.id,
        permissionId: permission.id,
      }),
    );

    return {
      message: `Permission "${permission.name}" berhasil ditetapkan kepada role "${role.name}"`,
    };
  }
}