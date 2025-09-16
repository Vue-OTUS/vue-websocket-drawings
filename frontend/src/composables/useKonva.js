import Konva from 'konva'
import { nanoid } from 'nanoid'
import { onMounted, ref } from 'vue'

export function useKonva(socket) {
  const lineColor = ref('red')

  const createdAt = new Date().getTime()

  let stage = null

  let otherClientsLines = {} // lineId -> points

  function getState() {
    const lines = stage.getLayers()[0].children.map((line) => ({
      id: line.id(),
      stroke: line.stroke(),
      points: line.points(),
    }))

    return {
      createdAt,
      lines,
    }
  }

  onMounted(() => {
    stage = new Konva.Stage({
      container: 'drawing',
      width: 800,
      height: 600,
    })

    let isDrawing = false

    let layer = new Konva.Layer()
    stage.add(layer)

    let currentLine = null

    socket.on('start-drawing', (payload) => {
      otherClientsLines[payload.id] = new Konva.Line({
        id: nanoid(),
        stroke: payload.lineColor,
        strokeWidth: 15,
        lineCap: 'round',
        lineJoin: 'bevel',
        points: payload.points,
      })

      layer.add(otherClientsLines[payload.id])
    })

    socket.on('continue-drawing', (payload) => {
      const line = otherClientsLines[payload.id]

      if (!line) return

      line.points(line.points().concat(payload.points))
    })

    socket.on('stop-drawing', (payload) => {
      if (!otherClientsLines[payload.id]) {
        return
      }

      delete otherClientsLines[payload.id]
    })

    socket.on('get-state', (response) => {
      response(getState())
    })

    socket.on('set-state', (payload) => {
      console.log('set-state', payload)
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

    socket.on('clear', () => {
      clearStage(false)
    })

    stage.on('mousedown', (e) => {
      const event = e.evt
      // Left mouse button
      if (event.button === 0) {
        isDrawing = true
        currentLine = new Konva.Line({
          id: nanoid(),
          stroke: lineColor.value,
          strokeWidth: 15,
          lineCap: 'round',
          lineJoin: 'bevel',
          points: [event.offsetX, event.offsetY],
        })

        layer.add(currentLine)

        socket.emit('start-drawing', {
          id: currentLine.id(),
          lineColor: lineColor.value,
          points: [event.offsetX, event.offsetY],
        })
      }
    })

    stage.on('mousemove', (e) => {
      const event = e.evt
      if (isDrawing) {
        currentLine.points(currentLine.points().concat([event.offsetX, event.offsetY]))

        socket.emit('continue-drawing', {
          id: currentLine.id(),
          points: [event.offsetX, event.offsetY],
        })
      }
    })

    stage.on('mouseup', () => stopDrawing())

    stage.on('mouseleave', () => stopDrawing())

    function stopDrawing() {
      isDrawing = false
      socket.emit('stop-drawing', { id: currentLine.id() })
      currentLine = null
    }
  })

  function clearStage(shouldEmit) {
    if (!stage) return

    if (shouldEmit) {
      socket.emit('clear')
    }

    stage.getLayers()[0].destroyChildren()
  }

  return { lineColor, clearStage: () => clearStage(true) }
}
