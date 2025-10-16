import dayjs from 'dayjs'

export type BookingFormValues = {
  startTime: dayjs.Dayjs
  endTime: dayjs.Dayjs
  description?: string
}

export type MemberFormValues = {
  email: string
  role: 'admin' | 'user'
}
