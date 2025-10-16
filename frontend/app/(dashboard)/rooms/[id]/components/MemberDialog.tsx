'use client'
import { MemberFormValues } from '@/types/common'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from '@mui/material'
import { useForm } from 'react-hook-form'

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (data: MemberFormValues) => void
}

export function MemberDialog({ open, onClose, onSubmit }: Props) {
  const { register, handleSubmit, reset } = useForm<MemberFormValues>({
    defaultValues: { email: '', role: 'user' },
  })

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <form
        onSubmit={handleSubmit((data) => {
          onSubmit(data)
          reset()
        })}
      >
        <DialogTitle>Додати учасника</DialogTitle>
        <DialogContent>
          <TextField
            {...register('email', { required: true })}
            label='Email користувача'
            fullWidth
            margin='normal'
          />
          <TextField
            {...register('role', { required: true })}
            label='Роль'
            select
            fullWidth
            margin='normal'
          >
            <MenuItem value='user'>Користувач</MenuItem>
            <MenuItem value='admin'>Адмін</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Скасувати</Button>
          <Button type='submit' variant='contained'>
            Додати
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
