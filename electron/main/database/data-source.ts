import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Todo } from './entity/Todo';
import { Tag } from './entity/Tag';
import path from 'path';
import { app } from 'electron';

const dbPath = path.join(app.getPath('userData'), 'todo.sqlite');

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: dbPath,
  synchronize: true, // In production, use migrations
  logging: false,
  entities: [Todo, Tag],
  migrations: [],
  subscribers: [],
});
