'use client'

import { useAuthStore } from '@/lib/store'
import { ExitToApp, MeetingRoom } from '@mui/icons-material'
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, logout } = useAuthStore()

  useEffect(() => {
    if (!user) {
      router.push('/login')
    }
  }, [user, router])

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  if (!user) {
    return null
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position='static'>
        <Toolbar>
          <MeetingRoom sx={{ mr: 2 }} />
          <Typography variant='h6' component='div' sx={{ flexGrow: 1 }}>
            Meeting Rooms
          </Typography>

          <Button color='inherit' component={Link} href='/rooms'>
            Кімнати
          </Button>
          <Button color='inherit' component={Link} href='/bookings'>
            Мої бронювання
          </Button>

          <Box sx={{ ml: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant='body2'>{user.name}</Typography>
            <Button color='inherit' startIcon={<ExitToApp />} onClick={handleLogout}>
              Вихід
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth='lg' sx={{ py: 4 }}>
        {children}
      </Container>
    </Box>
  )
}
