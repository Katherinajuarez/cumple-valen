import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  author: text('author').notNull(),
  content: text('content').notNull(),
  color: text('color').notNull().default('#fef08a'),
  photoUrl: text('photoUrl'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
