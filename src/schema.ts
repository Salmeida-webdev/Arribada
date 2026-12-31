import {sqliteTable,text,integer,primaryKey} from 'drizzle-orm/sqlite-core';
import {sql} from 'drizzle-orm';
export const catalog=sqliteTable('catalog',{kind:text('kind').notNull(),id:text('id').notNull(),payload:text('payload').notNull()},t=>[primaryKey({columns:[t.kind,t.id]})]);
export const meta=sqliteTable('app_meta',{key:text('key').primaryKey(),value:text('value').notNull()});
export const requests=sqliteTable('requests',{id:text('id').primaryKey(),requestKey:text('request_key').notNull().unique(),fingerprint:text('fingerprint').notNull(),kind:text('kind').notNull(),payload:text('payload').notNull(),total:integer('total').notNull(),createdAt:text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`)});
export const rateLimits=sqliteTable('rate_limits',{bucket:text('bucket').primaryKey(),count:integer('count').notNull(),expires:integer('expires').notNull()});
