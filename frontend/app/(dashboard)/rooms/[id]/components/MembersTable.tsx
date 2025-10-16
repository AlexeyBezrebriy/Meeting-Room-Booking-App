'use client'
import { Room } from '@/types'
import { Delete } from '@mui/icons-material'
import { Chip, IconButton, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'

interface Props {
  room: Room
  isOwner: boolean
  onDeleteMember: (id: string) => void
}

export function MembersTable({ room, isOwner, onDeleteMember }: Props) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Імʼя</TableCell>
          <TableCell>Email</TableCell>
          <TableCell>Роль</TableCell>
          <TableCell>Дії</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>{room.owner?.name}</TableCell>
          <TableCell>{room.owner?.email}</TableCell>
          <TableCell>
            <Chip label='Власник' color='primary' size='small' />
          </TableCell>
          <TableCell>-</TableCell>
        </TableRow>

        {room.members?.map((member) => (
          <TableRow key={member.id}>
            <TableCell>{member.user?.name}</TableCell>
            <TableCell>{member.user?.email}</TableCell>
            <TableCell>
              <Chip
                label={member.role === 'admin' ? 'Адмін' : 'Користувач'}
                color={member.role === 'admin' ? 'secondary' : 'default'}
                size='small'
              />
            </TableCell>
            <TableCell>
              {isOwner && (
                <IconButton size='small' color='error' onClick={() => onDeleteMember(member.id)}>
                  <Delete fontSize='small' />
                </IconButton>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
