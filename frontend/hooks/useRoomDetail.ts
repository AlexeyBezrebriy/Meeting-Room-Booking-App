'use client'

import { bookingsApi, roomsApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { Booking, Room } from '@/types'
import { BookingFormValues, MemberFormValues } from '@/types/common'
import { useEffect, useMemo, useState } from 'react'

export function useRoomDetail(roomId: string) {
  const { user } = useAuthStore()
  const [room, setRoom] = useState<Room | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  const loadRoom = async () => {
    try {
      const response = await roomsApi.getOne(roomId)
      setRoom(response.data)
    } catch (error) {
      console.error('Failed to load room:', error)
    }
  }

  const loadBookings = async () => {
    try {
      const response = await bookingsApi.getByRoom(roomId)
      setBookings(response.data)
    } catch (error) {
      console.error('Failed to load bookings:', error)
    }
  }

  useEffect(() => {
    if (roomId) {
      setLoading(true)
      Promise.all([loadRoom(), loadBookings()]).finally(() => setLoading(false))
    }
  }, [roomId])

  const isOwner = useMemo(() => room?.ownerId === user?.id, [room, user])
  const isAdmin = useMemo(() => {
    if (!user || !room) return false
    const userMember = room.members?.find((m) => m.userId === user.id)
    return isOwner || userMember?.role === 'admin'
  }, [room, user, isOwner])

  const handleBookingSubmit = async (data: BookingFormValues, editingBookingId?: string) => {
    const payload = {
      roomId,
      ...data,
      startTime: data.startTime.toISOString(),
      endTime: data.endTime.toISOString(),
    }
    if (editingBookingId) {
      await bookingsApi.update(editingBookingId, payload)
    } else {
      await bookingsApi.create(payload)
    }
    await loadBookings()
  }

  const handleDeleteBooking = async (id: string) => {
    if (window.confirm('Скасувати бронювання?')) {
      await bookingsApi.delete(id)
      await loadBookings()
    }
  }

  const handleAddMember = async (data: MemberFormValues) => {
    await roomsApi.addMember(roomId, data)
    await loadRoom()
  }

  const handleDeleteMember = async (memberId: string) => {
    if (window.confirm('Видалити учасника?')) {
      await roomsApi.removeMember(roomId, memberId)
      await loadRoom()
    }
  }

  return {
    room,
    bookings,
    loading,
    user,
    isOwner,
    isAdmin,
    handleBookingSubmit,
    handleDeleteBooking,
    handleAddMember,
    handleDeleteMember,
  }
}
