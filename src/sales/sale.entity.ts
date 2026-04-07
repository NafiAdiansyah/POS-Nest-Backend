import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('sales')
export class Sale {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('jsonb')
  items!: any[];

  @Column('decimal')
  totalPrice!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => User)
  cashier!: User;
}
