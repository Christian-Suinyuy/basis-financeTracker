import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './Schema';
import Category from './models/Category';
import Transaction from './models/Transaction';
import Budget from './models/Budget';
import Goal from './models/Goal';

const adapter = new SQLiteAdapter({
  schema,
  onSetUpError: (error) => {
    console.error('WatermelonDB setup error:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Category, Transaction, Budget, Goal],
});
