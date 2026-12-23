import { Roles } from '../../auth/enums/Roles.enum';
import { FamilyEntity } from '../../family/entities/Family.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { FileEntity } from '../../file/entities/File.entity';
import { NotificationEntity } from '../../notification/entities/Notifitcation.entity';
import { TelegramEntity } from '../../telegram/entities/Telegram.entity';

@Entity()
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  email: string;

  @Column()
  username: string;

  @Column({ nullable: true })
  password?: string;

  @Column({ default: JSON.stringify([Roles.USER]) })
  roles: string; // json arr

  @ManyToOne(() => FamilyEntity, (family) => family.members)
  family: FamilyEntity;

  @OneToOne(() => FamilyEntity, (family) => family.owner)
  @JoinColumn()
  familyOwned: FamilyEntity;

  @Column({ nullable: true })
  googleId?: string;

  @ManyToOne(
    () => FamilyEntity,
    (family: FamilyEntity) => family.joinRequests,
    {
      nullable: true,
    },
  )
  requestingToJoinFamily?: FamilyEntity | null;

  @OneToOne(() => FileEntity)
  @JoinColumn()
  avatar?: FileEntity | null;

  @OneToMany(() => NotificationEntity, (notification) => notification.user, {
    onDelete: 'CASCADE',
    cascade: true,
  })
  notifications: NotificationEntity[];

  @Column({ unique: true, type: 'bigint', default: null })
  telegramId: bigint | null;

  @OneToMany(() => TelegramEntity, (telegram) => telegram.user)
  telegramRequests: TelegramEntity[];

  @Column({ nullable: true, default: 'Europe/Berlin' })
  timezone: string;
}
