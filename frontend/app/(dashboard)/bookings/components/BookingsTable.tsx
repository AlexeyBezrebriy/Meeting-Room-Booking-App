'use client'

import { Booking } from '@/types'
import { Delete, Visibility } from '@mui/icons-material'
import {
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import dayjs from 'dayjs'
import { useRouter } from 'next/navigation'

interface Props {
  bookings: Booking[]
  onDelete: (id: string) => void
}

export function BookingsTable({ bookings, onDelete }: Props) {
  const router = useRouter()

  const isPast = (end: string) => dayjs(end).isBefore(dayjs())
  const isActive = (start: string, end: string) =>
    dayjs(start).isBefore(dayjs()) && dayjs(end).isAfter(dayjs())
  const isUpcoming = (start: string) => dayjs(start).isAfter(dayjs())

  if (bookings.length === 0)
    return (
      <Typography align='center' sx={{ py: 3 }}>
        Немає бронювань
      </Typography>
    )

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Кімната</TableCell>
            <TableCell>Початок</TableCell>
            <TableCell>Кінець</TableCell>
            <TableCell>Опис</TableCell>
            <TableCell>Статус</TableCell>
            <TableCell>Дії</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bookings.map((b) => (
            <TableRow key={b.id}>
              <TableCell>{b.room?.name}</TableCell>
              <TableCell>{dayjs(b.startTime).format('DD.MM.YYYY HH:mm')}</TableCell>
              <TableCell>{dayjs(b.endTime).format('DD.MM.YYYY HH:mm')}</TableCell>
              <TableCell>{b.description || '-'}</TableCell>
              <TableCell>
                {isPast(b.endTime) && <Chip label='Завершено' size='small' />}
                {isActive(b.startTime, b.endTime) && (
                  <Chip label='Активне' color='success' size='small' />
                )}
                {isUpcoming(b.startTime) && <Chip label='Майбутнє' color='primary' size='small' />}
              </TableCell>
              <TableCell>
                <IconButton size='small' onClick={() => router.push(`/rooms/${b.roomId}`)}>
                  <Visibility fontSize='small' />
                </IconButton>
                {!isPast(b.endTime) && (
                  <IconButton size='small' color='error' onClick={() => onDelete(b.id)}>
                    <Delete fontSize='small' />
                  </IconButton>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
