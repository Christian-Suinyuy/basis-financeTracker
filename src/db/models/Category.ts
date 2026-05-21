import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class Category extends Model {
  static table = 'categories';

  @field('server_id') serverId!: string;
  @field('user_id') userId!: string;
  @field('name') name!: string;
  @field('icon') icon!: string;
  @field('type') type!: string;
  @field('color') color!: string;
  @field('is_default') isDefault!: boolean;
  @field('sync_status') SyncStatus!: string;
  @readonly @date('created_at') createdAt!: Date;
}
