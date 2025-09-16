import { Server } from 'socket.io'

const server = new Server(3000, {
  cors: {
    origin: '*',
  },
})

server.on('connection', (clientSocket) => {
  clientSocket.broadcast
    .timeout(5000)
    .emitWithAck('get-state')
    .then((payloads) => {
      const oldestState = payloads.reduce((prev, curr) => {
        if (!curr.createdAt) return prev
        if (!prev.createdAt) return curr
        if (curr.createdAt < prev.createdAt) return curr
        else return prev
      }, {})

      clientSocket.emit('set-state', oldestState)
    })
    .catch((err) => {
      console.error('ERROR', err)
    })

  clientSocket.on('start-drawing', (payload) =>
    clientSocket.broadcast.emit('start-drawing', payload)
  )

  clientSocket.on('continue-drawing', (payload) =>
    clientSocket.broadcast.emit('continue-drawing', payload)
  )

  clientSocket.on('stop-drawing', (payload) => clientSocket.broadcast.emit('stop-drawing', payload))
  clientSocket.on('clear', () => clientSocket.broadcast.emit('clear'))
})

console.log('WS Server is up')
