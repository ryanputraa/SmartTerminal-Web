// Checks how messages from the local hardware service update what the
// kiosk screens show (lib/hardware-messages.ts).
import { test } from "node:test"
import assert from "node:assert/strict"
import { applyHardwareMessage } from "../lib/hardware-messages.ts"

const empty = () => ({ idCardData: null, passportData: null })
const jpeg = (b64) => "data:image/jpeg;base64," + b64

test("camera preview is shown as a JPEG data URL", () => {
  const s = applyHardwareMessage(empty(), { func: "camera-open", data: { previewImg: "AAA" } })
  assert.equal(s.cameraPreview, jpeg("AAA"))
  assert.equal(s.highPreview, undefined)
})

test("high-speed camera preview goes to its own slot", () => {
  const s = applyHardwareMessage(empty(), { func: "highCamera-open", data: { previewImg: "BBB" } })
  assert.equal(s.highPreview, jpeg("BBB"))
  assert.equal(s.cameraPreview, undefined)
})

test("face and photo images are taken from any message", () => {
  const s = applyHardwareMessage(empty(), { func: "camera-faceDetection", data: { faceImg: "F", photoImg: "P" } })
  assert.equal(s.faceImg, jpeg("F"))
  assert.equal(s.photoImg, jpeg("P"))
})

test("ID card read stores the card data", () => {
  const card = { name: "Test Person", idNumber: "0000" }
  const s = applyHardwareMessage(empty(), { func: "idCard-startRead", data: card })
  assert.deepEqual(s.idCardData, card)
})

test("passport read stores data and all four page images", () => {
  const data = { surname: "TEST", headImg: "H", colorImg: "C", irImg: "I", uvImg: "U" }
  const s = applyHardwareMessage(empty(), { func: "passport-startRead", data })
  assert.equal(s.passportData.surname, "TEST")
  assert.equal(s.passportHead, jpeg("H"))
  assert.equal(s.passportColor, jpeg("C"))
  assert.equal(s.passportIr, jpeg("I"))
  assert.equal(s.passportUv, jpeg("U"))
})

test("fingerprint scan fills preview, capture and each finger", () => {
  const data = {
    previewImg: "pv", captureImg: "cp",
    leftIndexImg: "i", leftMiddleImg: "m", leftRingImg: "r", leftLittleImg: "l",
  }
  const s = applyHardwareMessage(empty(), { func: "finger-startScan", data })
  assert.equal(s.fingerPreview, jpeg("pv"))
  assert.equal(s.fingerCapture, jpeg("cp"))
  assert.equal(s.leftIndexImg, jpeg("i"))
  assert.equal(s.leftMiddleImg, jpeg("m"))
  assert.equal(s.leftRingImg, jpeg("r"))
  assert.equal(s.leftLittleImg, jpeg("l"))
})

test("signature pad fills preview and the final signature", () => {
  const s = applyHardwareMessage(empty(), { func: "sign-startSign", data: { previewImg: "sp", signImg: "sg" } })
  assert.equal(s.signPreview, jpeg("sp"))
  assert.equal(s.signImg, jpeg("sg"))
})

test("a preview image only counts for the device that sent it", () => {
  const s = applyHardwareMessage(empty(), { func: "sign-startSign", data: { previewImg: "x" } })
  assert.equal(s.cameraPreview, undefined)
  assert.equal(s.fingerPreview, undefined)
})

test("earlier state is kept and not changed in place", () => {
  const prev = { ...empty(), cameraPreview: jpeg("old") }
  const s = applyHardwareMessage(prev, { func: "sign-startSign", data: { signImg: "sg" } })
  assert.equal(s.cameraPreview, jpeg("old"))
  assert.equal(prev.signImg, undefined)
  assert.notEqual(s, prev)
})

test("a message with no data or an unknown function changes nothing", () => {
  const prev = empty()
  assert.deepEqual(applyHardwareMessage(prev, { func: "camera-open" }), prev)
  assert.deepEqual(applyHardwareMessage(prev, { func: "something-else", data: { x: 1 } }), prev)
  assert.deepEqual(applyHardwareMessage(prev, { data: null }), prev)
})
