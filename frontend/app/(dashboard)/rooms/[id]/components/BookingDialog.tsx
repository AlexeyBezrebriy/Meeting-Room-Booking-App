'use client'
import { BookingFormValues } from '@/types/common'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import dayjs from 'dayjs'
import { Controller, useForm } from 'react-hook-form'

interface Props {
  open: boolean
  editing?: boolean
  initialData?: BookingFormValues
  onClose: () => void
  onSubmit: (data: BookingFormValues) => void
}

export function BookingDialog({ open, editing, initialData, onClose, onSubmit }: Props) {
  const { control, handleSubmit, register, reset } = useForm<BookingFormValues>({
    defaultValues: initialData || {
      startTime: dayjs(),
      endTime: dayjs().add(1, 'hour'),
      description: '',
    },
  })

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <form
        onSubmit={handleSubmit((data) => {
          onSubmit(data)
          reset()
        })}
      >
        <DialogTitle>{editing ? 'Редагувати бронювання' : 'Створити бронювання'}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Controller
              name='startTime'
              control={control}
              render={({ field }) => (
                <DateTimePicker
                  label='Початок'
                  value={field.value}
                  onChange={field.onChange}
                  slotProps={{ textField: { fullWidth: true, margin: 'normal' } }}
                />
              )}
            />
            <Controller
              name='endTime'
              control={control}
              render={({ field }) => (
                <DateTimePicker
                  label='Кінець'
                  value={field.value}
                  onChange={field.onChange}
                  slotProps={{ textField: { fullWidth: true, margin: 'normal' } }}
                />
              )}
            />
            <TextField
              {...register('description')}
              label='Опис'
              fullWidth
              margin='normal'
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Скасувати</Button>
          <Button type='submit' variant='contained'>
            {editing ? 'Зберегти' : 'Створити'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
