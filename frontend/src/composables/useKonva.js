import Konva from 'konva'
import { nanoid } from 'nanoid'
import { onMounted, ref } from 'vue'

export function useKonva(socket) {
  const lineColor = ref('red')

  let stage = null

  onMounted(() => {
    stage = new Konva.Stage({
      container: 'drawing',
      width: 800,
      height: 600,
    })

    let isDrawing = false

    let layer = new Konva.Layer()
    stage.add(layer)

    let myLine = null

    const loadedAt = new Date().getTime()

    let currentLines = {}

    socket.on('start-drawing', (payload) => {
      currentLines[payload.id] = new Konva.Line({
        id: payload.id,
        stroke: payload.stroke,
        strokeWidth: 15,
        lineCap: 'round',
        lineJoin: 'bevel',
        points: payload.points,
      })

      layer.add(currentLines[payload.id])

      console.log('start-drawing', payload)
    })

    socket.on('continue-drawing', (payload) => {
      const line = currentLines[payload.id]

      if (!line) return

      line.points(line.points().concat(payload.points))

      console.log('continue-drawing', payload)
    })

    socket.on('stop-drawing', (payload) => {
      if (!currentLines[payload.id]) return

      delete currentLines[payload.id]
    })

    socket.on('get-state', (response) => {
      const lines = stage.getLayers()[0].children.map((line) => ({
        id: line.id(),
        stroke: line.stroke(),
        points: line.points(),
      }))

      response({
        loadedAt,
        lines: lines,
      })
    })

    socket.on('set-state', (payload) => {
      if (!payload.lines) return

      payload.lines.forEach((line) => {
        layer.add(
          new Konva.Line({
            id: line.id,
            stroke: line.stroke,
            strokeWidth: 15,
            lineCap: 'round',
            lineJoin: 'bevel',
            points: line.points,
          }),
        )
      })
    })

    stage.on('mousedown', (e) => {
      const event = e.evt
      // Left mouse button
      if (event.button === 0) {
        isDrawing = true
        myLine = new Konva.Line({
          id: nanoid(),
          stroke: lineColor.value,
          strokeWidth: 15,
          lineCap: 'round',
          lineJoin: 'bevel',
          points: [event.offsetX, event.offsetY],
        })

        socket.emit('start-drawing', {
          id: myLine.id(),
          stroke: lineColor.value,
          points: [event.offsetX, event.offsetY],
        })

        layer.add(myLine)
      }
    })

    stage.on('mousemove', (e) => {
      const event = e.evt
      if (isDrawing) {
        myLine.points(myLine.points().concat([event.offsetX, event.offsetY]))

        socket.emit('continue-drawing', {
          id: myLine.id(),
          points: [event.offsetX, event.offsetY],
        })
      }
    })

    function finishDrawing() {
      if (myLine) {
        socket.emit('stop-drawing', { id: myLine.id() })
      }

      isDrawing = false
      myLine = null
    }

    stage.on('mouseup', () => {
      finishDrawing()
    })

    stage.on('mouseleave', () => {
      finishDrawing()
    })
  })

  socket.on('clear-stage', () => {
    if (!stage) return

    stage.getLayers()[0].destroyChildren()
  })

  function clearStage() {
    if (!stage) return

    socket.emit('clear-stage')

    stage.getLayers()[0].destroyChildren()
  }

  return { lineColor, clearStage }
}
