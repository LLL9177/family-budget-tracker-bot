import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserService } from './User.service';
import { GetUserDto } from '../dtos/getUser.dto';
import { BotGuard } from 'src/bot/bot.guard';
import { SetUserTimezone } from 'src/dtos/setUserTimezone.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('upload-avatar')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: { user: { id: string } },
  ) {
    await this.userService.setAvatar(file, req.user.id);
  }

  @Get()
  async getUser(@Query(new ValidationPipe()) dto: GetUserDto) {
    return await this.userService.findById(dto.id);
  }

  @UseGuards(BotGuard)
  @Get('timezone')
  async getTimezone(@Query('telegram_id') telegramId: bigint) {
    return await this.userService.getUserTimezone(telegramId);
  }

  @UseGuards(AuthGuard)
  @Get('default/timezone')
  async defeaultGetTimezone(@Req() req: { user: { id: string } }) {
    await this.userService.defaultGetUserTimezone(req.user.id);
  }

  @UseGuards(AuthGuard)
  @Post('timezone')
  async setTimezone(
    @Body() dto: SetUserTimezone,
    @Req() req: { user: { id: string } },
  ) {
    await this.userService.setUserTimezone(dto.timezone, req.user.id);
  }
}
