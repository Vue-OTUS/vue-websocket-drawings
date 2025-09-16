import Konva from 'konva'
import { nanoid } from 'nanoid'
import { onMounted, ref } from 'vue'

export function useKonva() {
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

    let currentLine = null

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
        })
        currentLine.points(currentLine.points().concat([event.offsetX, event.offsetY]))

        layer.add(currentLine)
      }
    })

    stage.on('mousemove', (e) => {
      const event = e.evt
      if (isDrawing) {
        currentLine.points(currentLine.points().concat([event.offsetX, event.offsetY]))
      }
    })

    stage.on('mouseup', () => {
      isDrawing = false
      currentLine = null
    })

    stage.on('mouseleave', () => {
      isDrawing = false
      currentLine = null
    })
  })

  function clearStage() {
    if (!stage) return

    stage.getLayers()[0].destroyChildren()
  }

  return { lineColor, clearStage }
}
