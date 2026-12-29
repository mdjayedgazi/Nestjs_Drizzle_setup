import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateProfileDto {

  @IsNotEmpty()
  @IsInt()
  age!: number;

  @IsNotEmpty()
  @IsString()
  biography!: string;

  @IsNotEmpty()
  @IsInt()
  userId!: number;
}