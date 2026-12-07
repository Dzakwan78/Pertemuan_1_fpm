import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePermissionDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama permission harus diisi' })
  @MaxLength(65, { message: 'Nama permission maksimal 65 karakter' })
  readonly name: string;

  @IsOptional()
  @IsString()
  readonly description?: string;
}