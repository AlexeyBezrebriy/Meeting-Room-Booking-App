'use client'

import { roomsApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { Room } from '@/types'
import { Add, Delete, Edit } from '@mui/icons-material'
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  TextField,
  Typography,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'

type RoomFormData = {
  name: string
  description?: string
}

export default function RoomsPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [dialogOpen, setDialogOpen] = useState<boolean>(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)

  const { register, handleSubmit, reset } = useForm<RoomFormData>()

  useEffect(() => {
    void loadRooms()
  }, [])

  const loadRooms = async () => {
    try {
      const response = await roomsApi.getAll()
      setRooms(response.data)
    } catch (error) {
      console.error('Failed to load rooms:', error)
    } finally {
      setLoading(false)
    }
  }

  const onSubmit: SubmitHandler<RoomFormData> = async (data) => {
    try {
      if (editingRoom) {
        await roomsApi.update(editingRoom.id, data)
      } else {
        await roomsApi.create(data)
      }
      setDialogOpen(false)
      reset()
      setEditingRoom(null)
      await loadRooms()
    } catch (error) {
      console.error('Save failed:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Видалити кімнату?')) return
    try {
      await roomsApi.delete(id)
      await loadRooms()
    } catch (error) {
      console.error('Delete failed:', error)
    }
  }

  const openEditDialog = (room: Room) => {
    setEditingRoom(room)
    reset({ name: room.name, description: room.description })
    setDialogOpen(true)
  }

  const openCreateDialog = () => {
    setEditingRoom(null)
    reset({ name: '', description: '' })
    setDialogOpen(true)
  }

  if (loading) return <Typography>Завантаження...</Typography>

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant='h4'>Переговорні кімнати</Typography>
        <Button variant='contained' startIcon={<Add />} onClick={openCreateDialog}>
          Створити кімнату
        </Button>
      </Box>

      <Grid container spacing={3}>
        {rooms.map((room) => (
          <Grid item xs={12} sm={6} md={4} key={room.id}>
            <Card>
              <CardContent>
                <Typography variant='h6' gutterBottom>
                  {room.name}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {room.description || 'Без опису'}
                </Typography>
                <Typography variant='caption' display='block' sx={{ mt: 1 }}>
                  Власник: {room.owner?.name || 'Ви'}
                </Typography>
              </CardContent>
              <CardActions>
                <Button size='small' onClick={() => router.push(`/rooms/${room.id}`)}>
                  Відкрити
                </Button>
                {room.ownerId === user?.id && (
                  <>
                    <IconButton size='small' onClick={() => openEditDialog(room)}>
                      <Edit fontSize='small' />
                    </IconButton>
                    <IconButton size='small' color='error' onClick={() => handleDelete(room.id)}>
                      <Delete fontSize='small' />
                    </IconButton>
                  </>
                )}
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth='sm' fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle>{editingRoom ? 'Редагувати кімнату' : 'Створити кімнату'}</DialogTitle>
          <DialogContent>
            <TextField {...register('name')} label='Назва' fullWidth margin='normal' required />
            <TextField
              {...register('description')}
              label='Опис'
              fullWidth
              margin='normal'
              multiline
              rows={3}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Скасувати</Button>
            <Button type='submit' variant='contained'>
              {editingRoom ? 'Зберегти' : 'Створити'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
