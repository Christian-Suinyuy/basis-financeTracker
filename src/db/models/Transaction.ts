import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';

export default class Transaction extends Model {
  static table = 'transactions';

  @field('server_id') serverId!: string;
  @field('user_id') userId!: string;
  @field('amount') amount!: number;
  @field('type') type!: string;
  @field('category_id') categoryId!: string;
  @field('note') note!: string;
  @field('receipt_url') receiptUrl!: string;
  @field('transaction_date') transactionDate!: string;
  @field('is_recurring') isRecurring!: boolean;
  @field('recurring_frequency') recurringFrequency!: string;
  @field('goal_id') goalId!: string;
  @field('is_deleted') isDeleted!: boolean;
  @field('sync_status') SyncStatus!: string;
  @field('retry_count') retryCount!: number;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
