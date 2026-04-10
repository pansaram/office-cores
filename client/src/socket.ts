import { io } from 'socket.io-client';

// In dev, Vite proxies /socket.io → Express on 3001
// In prod, both run on the same origin
const socket = io({ path: '/socket.io' });

export default socket;
