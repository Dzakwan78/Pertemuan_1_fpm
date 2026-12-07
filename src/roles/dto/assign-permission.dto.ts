import { IsNotEmpty, IsUUID } from 'class-validator';

export class AssignPermissionDto {
  @IsUUID('all', { message: 'Permission harus berupa UUID yang valid' })
  @IsNotEmpty({ message: 'Permission harus diisi' })
  readonly permission: string;
}