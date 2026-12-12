import type { HardwareState } from "@/hooks/use-hardware-ws"

// Applies one message from the hardware service (ws://127.0.0.1:8909) to the
// screen state. Kept free of React so it can be tested on its own.
export function applyHardwareMessage(prev: HardwareState, msg: Record<string, any>): HardwareState {
  const func: string | undefined = msg.func
  const data = msg.data || {}

  const next = { ...prev }

  // Camera
  if (func?.startsWith("camera-open") && data.previewImg) {
    next.cameraPreview = "data:image/jpeg;base64," + data.previewImg
  }
  if (data.faceImg) {
    next.faceImg = "data:image/jpeg;base64," + data.faceImg
  }

  // High-speed camera
  if (func?.startsWith("highCamera-open") && data.previewImg) {
    next.highPreview = "data:image/jpeg;base64," + data.previewImg
  }
  if (data.photoImg) {
    next.photoImg = "data:image/jpeg;base64," + data.photoImg
  }

  // ID Card
  if (func?.startsWith("idCard-startRead")) {
    next.idCardData = data || null
  }

  // Passport
  if (func?.startsWith("passport-startRead")) {
    next.passportData = data || null
    if (data.headImg) next.passportHead = "data:image/jpeg;base64," + data.headImg
    if (data.colorImg) next.passportColor = "data:image/jpeg;base64," + data.colorImg
    if (data.irImg) next.passportIr = "data:image/jpeg;base64," + data.irImg
    if (data.uvImg) next.passportUv = "data:image/jpeg;base64," + data.uvImg
  }

  // Fingerprint
  if (func?.startsWith("finger-startScan")) {
    if (data.previewImg) next.fingerPreview = "data:image/jpeg;base64," + data.previewImg
    if (data.captureImg) next.fingerCapture = "data:image/jpeg;base64," + data.captureImg
    if (data.leftIndexImg) next.leftIndexImg = "data:image/jpeg;base64," + data.leftIndexImg
    if (data.leftMiddleImg) next.leftMiddleImg = "data:image/jpeg;base64," + data.leftMiddleImg
    if (data.leftRingImg) next.leftRingImg = "data:image/jpeg;base64," + data.leftRingImg
    if (data.leftLittleImg) next.leftLittleImg = "data:image/jpeg;base64," + data.leftLittleImg
  }

  // Signature
  if (func?.startsWith("sign-startSign")) {
    if (data.previewImg) next.signPreview = "data:image/jpeg;base64," + data.previewImg
    if (data.signImg) next.signImg = "data:image/jpeg;base64," + data.signImg
  }

  return next
}
