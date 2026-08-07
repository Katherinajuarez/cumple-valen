import { getMessages } from '@/app/actions/messages'
import { BirthdayApp } from '@/components/birthday-app'

export default async function Page() {
  const messages = await getMessages()
  return <BirthdayApp initialMessages={messages} />
}
