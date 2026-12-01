import { DirectionalLight, Group, HemisphereLight } from 'three'
import { localToWorld, tableToLocal } from './coordinates'

const SHADOW_MAP_SIZE = 1024
const SHADOW_EXTENT = 0.7

/** Key light above the back of the table, which casts the shadows, and a soft fill light. */
export function createLights(): Group {
  const group = new Group()
  const fill = new HemisphereLight('#cfe9ff', '#0a1410', 0.55)
  const key = new DirectionalLight('#ffffff', 2.4)
  const target = localToWorld(tableToLocal(260, 560))
  key.position.set(0.35, 1.7, -0.55)
  key.target.position.set(target.x, target.y, target.z)
  key.castShadow = true
  key.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE)
  key.shadow.camera.left = -SHADOW_EXTENT
  key.shadow.camera.right = SHADOW_EXTENT
  key.shadow.camera.top = SHADOW_EXTENT
  key.shadow.camera.bottom = -SHADOW_EXTENT
  key.shadow.camera.near = 0.5
  key.shadow.camera.far = 3.5
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.015
  group.add(fill, key, key.target)
  return group
}
