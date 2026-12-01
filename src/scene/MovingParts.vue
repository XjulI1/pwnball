<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import { Group, Mesh } from 'three'
import { onBeforeUnmount } from 'vue'
import { TABLE } from '../engine'
import { tableToLocal } from './coordinates'
import { DIMENSIONS } from './dimensions'
import type { TableFeed } from './feed'
import { interpolateAngle, interpolateBall, plungerRecoil } from './interpolation'
import { gateOpening, portHeight, spinnerAngle } from './lamps'
import type { SceneMaterials } from './materials'
import { mm } from './parts/build'
import { buildFlipper } from './parts/flipper'
import { buildBall, buildGates, buildPlunger, buildSpinner } from './parts/mechanisms'
import { buildPorts } from './parts/targets'

const props = defineProps<{ feed: TableFeed; materials: SceneMaterials }>()

const materials = props.materials
const ball = buildBall(materials)
const flippers = [buildFlipper(TABLE.flippers.left, materials), buildFlipper(TABLE.flippers.right, materials)]
const plunger = buildPlunger(materials)
const plungerRestZ = plunger.position.z
const ports = buildPorts(materials)
const spinner = buildSpinner(materials)
const gates = buildGates(materials)

const root = new Group()
root.add(
  ball,
  plunger,
  spinner.group,
  ...flippers.map((flipper) => flipper.pivot),
  ...ports.map((port) => port.group),
  ...gates.map((gate) => gate.hinge),
)

function sync(): void {
  const { previous, current, alpha, time, lamps } = props.feed.latest
  const view = interpolateBall(previous, current, alpha)
  const at = tableToLocal(view.x, view.y, TABLE.ballRadius)
  ball.visible = view.visible
  ball.position.set(at.x, at.y, at.z)
  for (const flipper of flippers) flipper.pivot.rotation.y = -interpolateAngle(previous, current, flipper.side, alpha)
  plunger.position.z = plungerRestZ + mm(plungerRecoil(previous, current, alpha))
  for (const port of ports) {
    port.group.position.y = mm(portHeight(lamps, port.id, time, current.ports[port.id]) - DIMENSIONS.targetHeight)
  }
  spinner.blade.rotation.x = spinnerAngle(lamps, time)
  for (const gate of gates) gate.swing.rotation.x = gate.direction * gateOpening(lamps, gate.id, time)
}

sync()
useLoop().onBeforeRender(sync)

onBeforeUnmount(() => {
  root.traverse((object) => {
    if (object instanceof Mesh) object.geometry.dispose()
  })
})
</script>

<template>
  <primitive :object="root" />
</template>
