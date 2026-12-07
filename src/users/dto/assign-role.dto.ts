import { IsNotEmpty, IsUUID } from 'class-validator';

export class AssignRoleDto {
  @IsUUID('all', { message: 'Role harus berupa UUID yang valid' })
  @IsNotEmpty({ message: 'Role harus diisi' })
  readonly role: string;
}