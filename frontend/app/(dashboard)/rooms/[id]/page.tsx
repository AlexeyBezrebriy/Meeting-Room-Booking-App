'use client'

import { useRoomDetail } from '@/hooks/useRoomDetail'
import { Booking } from '@/types'
import { BookingFormValues, MemberFormValues } from '@/types/common'
import { Add } from '@mui/icons-material'
import { Box, Button, Tab, Tabs, Typography } from '@mui/material'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AxiosError } from 'axios'
import dayjs from 'dayjs'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { BookingDialog } from './components/BookingDialog'
import { BookingsTable } from './components/BookingsTable'
import { MemberDialog } from './components/MemberDialog'
import { MembersTable } from './components/MembersTable'

export default function RoomDetailPage() {
  const { id: roomId } = useParams() as { id: string }
  const [tab, setTab] = useState(0)
  const [bookingDialog, setBookingDialog] = useState(false)
  const [memberDialog, setMemberDialog] = useState(false)
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null)

  const {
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
  } = useRoomDetail(roomId)

  const onSubmitBooking = async (data: BookingFormValues) => {
    try {
      await handleBookingSubmit(data, editingBooking?.id)
      setBookingDialog(false)
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        alert(error.response?.data?.message || 'Помилка під час збереження бронювання')
      } else {
        alert('Помилка під час збереження бронювання')
      }
    }
  }

  const onSubmitMember = async (data: MemberFormValues) => {
    try {
      await handleAddMember(data)
      setMemberDialog(false)
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        alert(error.response?.data?.message || 'Помилка під час додавання учасника')
      } else {
        alert('Помилка під час додавання учасника')
      }
    }
  }

  const openEditBooking = (booking: Booking) => {
    setEditingBooking(booking)
    setBookingDialog(true)
  }

  const openCreateBooking = () => {
    setEditingBooking(null)
    setBookingDialog(true)
  }

  const handleCloseBookingDialog = () => {
    setBookingDialog(false)
    setEditingBooking(null)
  }

  if (loading || !room) {
    return <Typography>Завантаження...</Typography>
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box>
        <Box sx={{ mb: 3 }}>
          <Typography variant='h4' gutterBottom>
            {room.name}
          </Typography>
          <Typography variant='body1' color='text.secondary'>
            {room.description || 'Без опису'}
          </Typography>
        </Box>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
          <Tab label='Бронювання' />
          <Tab label='Учасники' />
        </Tabs>

        {tab === 0 && (
          <Box>
            <Box sx={{ mb: 2 }}>
              <Button variant='contained' startIcon={<Add />} onClick={openCreateBooking}>
                Створити бронювання
              </Button>
            </Box>
            <BookingsTable
              bookings={bookings}
              currentUser={user}
              isAdmin={isAdmin}
              onEdit={openEditBooking}
              onDelete={handleDeleteBooking}
            />
          </Box>
        )}

        {/* Members Tab */}
        {tab === 1 && (
          <Box>
            {isOwner && (
              <Box sx={{ mb: 2 }}>
                <Button
                  variant='contained'
                  startIcon={<Add />}
                  onClick={() => setMemberDialog(true)}
                >
                  Додати учасника
                </Button>
              </Box>
            )}
            <MembersTable room={room} isOwner={isOwner} onDeleteMember={handleDeleteMember} />
          </Box>
        )}

        <BookingDialog
          open={bookingDialog}
          editing={!!editingBooking}
          initialData={
            editingBooking
              ? {
                  startTime: dayjs(editingBooking.startTime),
                  endTime: dayjs(editingBooking.endTime),
                  description: editingBooking.description,
                }
              : undefined
          }
          onClose={handleCloseBookingDialog}
          onSubmit={onSubmitBooking}
        />

        <MemberDialog
          open={memberDialog}
          onClose={() => setMemberDialog(false)}
          onSubmit={onSubmitMember}
        />
      </Box>
    </LocalizationProvider>
  )
}
