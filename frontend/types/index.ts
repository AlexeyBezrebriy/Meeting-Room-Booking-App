export type User = {
  id: string
  name: string
  email: string
}

export type Room = {
  id: string
  name: string
  description?: string
  ownerId: string
  owner?: User
  members?: RoomMember[]
  createdAt: string
}

export type RoomMember = {
  id: string
  roomId: string
  userId: string
  role: 'admin' | 'user'
  user?: User
  createdAt: string
}

export type Booking = {
  id: string
  roomId: string
  userId: string
  startTime: string
  endTime: string
  description?: string
  room?: Room
  user?: User
  createdAt: string
}
