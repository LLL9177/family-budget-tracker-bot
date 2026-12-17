import { IsEmail, IsString, IsTimeZone } from 'class-validator';

export class UserDto {
  @IsEmail()
  email: string;

  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsString()
  repeat_password: string;

  @IsTimeZone()
  timezone: string;
}
