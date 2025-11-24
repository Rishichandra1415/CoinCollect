
const express = require('express')
const next = require('next')
const { createServer } = require('http')
const { Server } = require('socket.io')
const { v4: uuidv4 } = require('uuid')

const dev = process.env.NODE_ENV !== 'production'
const app = next({ dev })
const handle = app.getRequestHandler()

const TICK_RATE = 100 // ms

app.prepare().then(() => {
  const server = express()
  const httpServer = createServer(server)
  const io = new Server(httpServer)

  // In-memory rooms
  const rooms = {}

  function createRoom(id) {
    rooms[id] = {
      players: {},
      coins: [],
      started: false
    }
    // spawn some initial coins
    for (let i=0;i<5;i++) spawnCoin(rooms[id])
  }

  function spawnCoin(room) {
    room.coins.push({
      id: uuidv4(),
      x: Math.floor(Math.random()*760)+20,
      y: Math.floor(Math.random()*460)+20,
      value: 1
    })
  }

  io.on('connection', socket => {
    console.log('conn', socket.id)

    socket.on('join_room', ({roomId, name}) => {
      if (!rooms[roomId]) createRoom(roomId)
      const room = rooms[roomId]
      room.players[socket.id] = {id: socket.id, name: name||'Anon', x: Math.random()*800, y: Math.random()*500, score:0}
      socket.join(roomId)
      io.to(roomId).emit('room_state', room)
    })

    socket.on('start_game', ({roomId}) => {
      const room = rooms[roomId]
      if (!room) return
      room.started = true
      // broadcast start
      io.to(roomId).emit('game_started', {coins: room.coins})
      // simple game loop for this room
      room.interval = setInterval(()=>{
        io.to(roomId).emit('tick', {players: room.players, coins: room.coins})
      }, TICK_RATE)
      // end game after 30s
      setTimeout(()=>{
        clearInterval(room.interval)
        room.started = false
        io.to(roomId).emit('game_over', {players: room.players})
        // reset scores & coins
        room.coins = []
        for (let i=0;i<5;i++) spawnCoin(room)
        Object.values(room.players).forEach(p=>p.score=0)
      }, 30000)
    })

    socket.on('player_move', ({roomId, x, y}) => {
      const room = rooms[roomId]
      if (!room) return
      if (!room.players[socket.id]) return
      room.players[socket.id].x = x
      room.players[socket.id].y = y
      // check coin collisions (simple distance)
      for (let i = room.coins.length-1; i>=0; i--) {
        const c = room.coins[i]
        const dx = c.x - x
        const dy = c.y - y
        if (Math.sqrt(dx*dx+dy*dy) < 24) {
          // collect
          room.players[socket.id].score += c.value
          room.coins.splice(i,1)
          spawnCoin(room)
          io.to(roomId).emit('collected', {playerId: socket.id, coinId: c.id})
        }
      }
    })

    socket.on('leave_room', ({roomId})=>{
      const room = rooms[roomId]
      if (room && room.players[socket.id]) {
        delete room.players[socket.id]
        socket.leave(roomId)
        io.to(roomId).emit('room_state', room)
      }
    })

    socket.on('disconnect', ()=> {
      // remove from any rooms
      Object.values(rooms).forEach(room=>{
        if (room.players[socket.id]) {
          delete room.players[socket.id]
        }
      })
    })
  })

  server.all('*', (req, res) => {
    return handle(req, res)
  })

  const PORT = process.env.PORT || 3000
  httpServer.listen(PORT, err => {
    if (err) throw err
    console.log('> Ready on http://localhost:' + PORT)
  })
})
