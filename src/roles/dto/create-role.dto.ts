import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama role harus diisi' })
  @MaxLength(65, { message: 'Nama role maksimal 65 karakter' })
  readonly name: string;

  @IsOptional()
  @IsString()
  readonly description?: string;
}