'use client'

import { useBookings } from '@/hooks/useBookings'
import { Box, Typography } from '@mui/material'
import { BookingsTable } from './components/BookingsTable'

export default function BookingsPage() {
  const { bookings, loading, deleteBooking } = useBookings()

  if (loading) return <Typography>Завантаження...</Typography>

  return (
    <Box>
      <Typography variant='h4' gutterBottom>
        Мої бронювання
      </Typography>
      <BookingsTable bookings={bookings} onDelete={deleteBooking} />
    </Box>
  )
}
