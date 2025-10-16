'use client'

import { bookingsApi } from '@/lib/api'
import { Booking } from '@/types'
import { useEffect, useState } from 'react'

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  const loadBookings = async () => {
    try {
      const { data } = await bookingsApi.getAll()
      setBookings(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const deleteBooking = async (id: string) => {
    if (!confirm('Скасувати бронювання?')) return
    try {
      await bookingsApi.delete(id)
      loadBookings()
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  return { bookings, loading, deleteBooking }
}
