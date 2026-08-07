'use server'

import { db } from '@/lib/db'
import { messages } from '@/lib/db/schema'
import { desc, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export async function getMessages() {
  return db.select().from(messages).orderBy(desc(messages.createdAt))
}

export async function addMessage(data: {
  author: string
  content: string
  color: string
  photoUrl?: string
}) {
  if (!data.author.trim() || !data.content.trim()) {
    throw new Error('Author and content are required')
  }
  await db.insert(messages).values({
    author: data.author.trim(),
    content: data.content.trim(),
    color: data.color,
    photoUrl: data.photoUrl ?? null,
  })
  revalidatePath('/')
}

export async function deleteMessage(id: number) {
  await db.delete(messages).where(eq(messages.id, id))
  revalidatePath('/')
}
