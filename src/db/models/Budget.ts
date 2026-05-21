import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';

export default class Budget extends Model {
  static table = 'budgets';

  @field('server_id') serverId!: string;
  @field('user_id') userId!: string;
  @field('category_id') categoryId!: string;
  @field('amount') amount!: number;
  @field('period') period!: string;
  @field('alert_at_percent') alertAtPercent!: number;
  @field('notifications_enabled') notificationsEnabled!: boolean;
  @field('sync_status') SyncStatus!: string;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
