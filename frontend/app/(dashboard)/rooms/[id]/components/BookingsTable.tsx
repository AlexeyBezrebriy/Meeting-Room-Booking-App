'use client'
import { Booking, User } from '@/types'
import { Delete, Edit } from '@mui/icons-material'
import { Chip, IconButton, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'
import dayjs from 'dayjs'

interface Props {
  bookings: Booking[]
  currentUser: User | null
  isAdmin: boolean
  onEdit: (booking: Booking) => void
  onDelete: (id: string) => void
}

export function BookingsTable({ bookings, currentUser, isAdmin, onEdit, onDelete }: Props) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Користувач</TableCell>
          <TableCell>Початок</TableCell>
          <TableCell>Кінець</TableCell>
          <TableCell>Опис</TableCell>
          <TableCell>Статус</TableCell>
          <TableCell>Дії</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {bookings.map((booking) => {
          const isOwner = booking.userId === currentUser?.id
          const isPast = dayjs(booking.endTime).isBefore(dayjs())
          const isActive = dayjs(booking.startTime).isBefore(dayjs()) && !isPast
          const isFuture = dayjs(booking.startTime).isAfter(dayjs())

          return (
            <TableRow key={booking.id}>
              <TableCell>{booking.user?.name}</TableCell>
              <TableCell>{dayjs(booking.startTime).format('DD.MM.YYYY HH:mm')}</TableCell>
              <TableCell>{dayjs(booking.endTime).format('DD.MM.YYYY HH:mm')}</TableCell>
              <TableCell>{booking.description || '-'}</TableCell>
              <TableCell>
                {isPast && <Chip label='Завершено' size='small' />}
                {isActive && <Chip label='Активне' color='success' size='small' />}
                {isFuture && <Chip label='Майбутнє' color='primary' size='small' />}
              </TableCell>
              <TableCell>
                {(isOwner || isAdmin) && (
                  <>
                    <IconButton size='small' onClick={() => onEdit(booking)}>
                      <Edit fontSize='small' />
                    </IconButton>
                    <IconButton size='small' color='error' onClick={() => onDelete(booking.id)}>
                      <Delete fontSize='small' />
                    </IconButton>
                  </>
                )}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
