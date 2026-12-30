import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { UserDto } from 'src/dtos/user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { HashService } from '../auth/services/Hash.service';
import { UserEntity } from './entities/User.entity';
import { FileService } from '../file/services/File.service';
import { FileTypeEnum } from '../enums/FileType.enum';
import { IUser } from 'src/types/User.interface';
import { Roles } from '../auth/enums/Roles.enum';

interface IUserService {
  create(user: UserDto): Promise<void>;
  createGoogleUser(user: {
    email: string;
    username: string;
    googleId: string;
  }): Promise<UserEntity>;
  findById(id: string, getOwned: boolean): Promise<UserEntity | null>;
  findByUsername(
    username: string,
    getOwned: boolean,
  ): Promise<UserEntity | null>;
  findByEmail(email: string, getOwned: boolean): Promise<UserEntity | null>;
  findByGoogleId(
    googleId: string,
    getOwned: boolean,
  ): Promise<UserEntity | null>;
  changeUser(newUser: UserEntity): Promise<void>;
  userType(id: string): Promise<'google' | 'local'>;
  setAvatar(file: Express.Multer.File, userId: string): Promise<void>;
  findByTelegramId(telegramId: bigint): Promise<UserEntity | null>;
  getUserTimezone(telegramId: bigint): Promise<string | void>;
  setUserTimezone(timezone: string, userId: string): Promise<void>;
  defaultGetUserTimezone(userId: string): Promise<string | null>;
  save(data: IUser): Promise<string>;
}

@Injectable()
export class UserService implements IUserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly hashService: HashService,
    private readonly fileService: FileService,
  ) {}

  async create(data: UserDto): Promise<void> {
    await this.userRepository.insert({
      email: data.email,
      username: data.username,
      password: this.hashService.hash(data.password),
      timezone: data.timezone ?? undefined,
    });
  }

  async createGoogleUser(data: {
    email: string;
    username: string;
    googleId: string;
  }): Promise<UserEntity> {
    return await this.userRepository.save({
      ...data,
      roles: JSON.stringify([Roles.USER]),
    });
  }

  async findById(
    id: string,
    getOwned: boolean = false,
    getPassword: boolean = false,
    getFamily: boolean = !getOwned,
    getNotifications: boolean = true,
    getAvatar: boolean = true,
  ): Promise<UserEntity | null> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: {
        family: getFamily
          ? {
              joinRequests: true,
              owner: true,
              members: {
                avatar: true,
              },
              avatar: true,
              banner: true,
            }
          : false,
        familyOwned: getOwned,
        avatar: getAvatar,
        notifications: getNotifications,
      },
    });
    if (!user) throw new NotFoundException('User not found');

    if (!getPassword) delete user.password;
    return user;
  }

  async findByUsername(
    username: string,
    getOwned: boolean = false,
  ): Promise<UserEntity | null> {
    return this.userRepository.findOne({
      where: { username },
      relations: { family: true, familyOwned: getOwned, avatar: true },
    });
  }

  async findByEmail(
    email: string,
    getOwned: boolean = false,
  ): Promise<UserEntity | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: { family: true, familyOwned: getOwned, avatar: true },
    });
  }

  async findByGoogleId(
    googleId: string,
    getOwned: boolean = false,
  ): Promise<UserEntity | null> {
    return this.userRepository.findOne({
      where: { googleId },
      relations: { family: true, familyOwned: getOwned, avatar: true },
    });
  }

  async changeUser(newUser: UserEntity): Promise<void> {
    await this.userRepository.save(newUser);
  }

  async userType(id: string): Promise<'google' | 'local'> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('User not found');
    if (user?.googleId) return 'google';
    return 'local';
  }

  async setAvatar(file: Express.Multer.File, userId: string): Promise<void> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    const avatar = await this.fileService.upload(
      file.buffer,
      FileTypeEnum.USER_AVATAR,
    );

    user.avatar = avatar;
    await this.userRepository.save(user);
  }

  async findByTelegramId(telegramId: bigint): Promise<UserEntity | null> {
    return await this.userRepository.findOne({
      where: { telegramId },
      relations: { family: true },
    });
  }

  async getUserTimezone(telegramId: bigint): Promise<string | void> {
    const user = await this.userRepository.findOneBy({ telegramId });
    if (!user) throw new NotFoundException('User not found');
    return user.timezone;
  }

  async setUserTimezone(timezone: string, userId: string): Promise<void> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    user.timezone = timezone;
    await this.userRepository.save(user);
  }

  async defaultGetUserTimezone(userId: string): Promise<string | null> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    return user.timezone;
  }

  async save(data: IUser): Promise<string> {
    return (await this.userRepository.save(data)).id;
  }
}
