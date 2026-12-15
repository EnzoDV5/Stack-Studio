/** Traces the logo off the main thread: pixels in, shape out (its big arrays transferred back). */
import { traceCoverage, type Shape } from './shape'

interface TraceRequest {
  data: Uint8ClampedArray
  w: number
  h: number
}

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<TraceRequest>) => void) | null
  postMessage: (message: Shape | null, transfer: Transferable[]) => void
}

scope.onmessage = ({ data: { data, w, h } }) => {
  let shape: Shape | null = null
  try {
    shape = traceCoverage(data, w, h)
  } catch {
    shape = null
  }
  scope.postMessage(shape, shape ? [shape.field.buffer, shape.glow.buffer] : [])
}
