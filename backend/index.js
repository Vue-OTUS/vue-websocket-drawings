import { Server } from 'socket.io'

const io = new Server({
  cors: {
    accept: '*',
  },
})

io.on('connection', (socket) => {
  console.log('connection')

  socket.broadcast
    .timeout(5000)
    .emitWithAck('get-state')
    .then((payloads) => {
      const oldestState = payloads.reduce((prev, curr) => {
        if (!curr.loadedAt) return prev
        if (!prev.loadedAt) return curr
        if (curr.loadedAt < prev.loadedAt) return curr
        else return prev
      }, {})

      console.log('oldestState', oldestState)

      socket.emit('set-state', oldestState)
    })
    .catch((err) => {
      console.error('ERROR', err)
    })

  socket.on('start-drawing', (payload) => {
    socket.broadcast.emit('start-drawing', payload)
    console.log('start-drawing', payload)
  })

  socket.on('continue-drawing', (payload) => {
    socket.broadcast.emit('continue-drawing', payload)
    console.log('continue-drawing', payload)
  })

  socket.on('stop-drawing', (payload) => {
    socket.broadcast.emit('stop-drawing', payload)
    console.log('stop-drawing', payload)
  })

  socket.on('clear-stage', (payload) => {
    socket.broadcast.emit('clear-stage', payload)
    console.log('clear-stage', payload)
  })
})

console.log('WS Server is up')

io.listen(3000)
