import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || '', {
      path: '/socket.io/',
      autoConnect: false, // We'll connect manually when needed
    });
  }
  return socket;
};
