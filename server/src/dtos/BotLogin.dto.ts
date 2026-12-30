import { IsEnum, IsString } from 'class-validator';
import { IsBigInt } from 'src/decorators/IsBigInt.decorator';

enum Lang {
  en = 'en',
  uk = 'uk',
}

export class BotLoginDto {
  @IsString()
  username: string;

  @IsEnum(Lang)
  lang: Lang;

  @IsBigInt()
  telegram_id: bigint;
}
