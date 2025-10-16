'use client'

import { authApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Container, Link, Paper, TextField, Typography } from '@mui/material'
import { AxiosError } from 'axios'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2, 'Мінімум 2 символи'),
  email: z.string().email('Невірний email'),
  password: z.string().min(6, 'Мінімум 6 символів'),
})

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const router = useRouter()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true)
      setError('')
      const response = await authApi.register(data)
      setAuth(response.data.user, response.data.access_token)
      router.push('/rooms')
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        setError(error.response?.data?.message || 'Помилка реєстрації')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth='sm'>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Typography variant='h4' align='center' gutterBottom>
            Реєстрація
          </Typography>

          {error && (
            <Alert severity='error' sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              {...register('name')}
              label="Ім'я"
              fullWidth
              margin='normal'
              error={!!errors.name}
              helperText={errors.name?.message}
            />

            <TextField
              {...register('email')}
              label='Email'
              fullWidth
              margin='normal'
              error={!!errors.email}
              helperText={errors.email?.message}
            />

            <TextField
              {...register('password')}
              label='Пароль'
              type='password'
              fullWidth
              margin='normal'
              error={!!errors.password}
              helperText={errors.password?.message}
            />

            <Button
              type='submit'
              variant='contained'
              fullWidth
              size='large'
              sx={{ mt: 3 }}
              disabled={loading}
            >
              {loading ? 'Завантаження...' : 'Зареєструватись'}
            </Button>

            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Typography variant='body2'>
                Вже є акаунт?{' '}
                <Link href='/login' underline='hover'>
                  Увійти
                </Link>
              </Typography>
            </Box>
          </form>
        </Paper>
      </Box>
    </Container>
  )
}
