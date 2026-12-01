class ToyRenderer {
  constructor(canvas) {
    this.canvas = canvas
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true })
    if (!gl) throw Error('WebGL is required to turn and export the character.')
    this.gl = gl
    const vertex = `
      attribute vec3 position, normal, pigment;
      attribute float material;
      uniform vec2 angle;
      varying vec3 surface, lightingNormal, color;
      varying float finish;
      vec3 turn(vec3 point) {
        vec3 yawed = vec3(cos(angle.x)*point.x+sin(angle.x)*point.z,point.y,-sin(angle.x)*point.x+cos(angle.x)*point.z);
        return vec3(yawed.x,cos(angle.y)*yawed.y-sin(angle.y)*yawed.z,sin(angle.y)*yawed.y+cos(angle.y)*yawed.z);
      }
      void main(){
        vec3 view = turn(position-vec3(0.,.16,0.));
        float perspective = 1.-.075*view.z;
        gl_Position=vec4(view.x/1.47,view.y/1.47,-view.z*.19,perspective);
        surface=position; lightingNormal=turn(normal); color=pigment; finish=material;
      }`
    const fragment = `
      precision highp float;
      varying vec3 surface, lightingNormal, color;
      varying float finish;
      float hash(vec3 value){
        value=fract(value*.3183099+vec3(.13,.73,.31))*17.;
        return fract(value.x*value.y*value.z*(value.x+value.y+value.z));
      }
      void main(){
        vec3 normal=normalize(lightingNormal);
        vec3 light=normalize(vec3(-.64,.83,.95));
        float diffuse=max(0.,dot(normal,light));
        float sky=.5+.5*normal.y;
        float sheen=pow(1.-abs(normal.z),3.)*(.18+.25*max(normal.y,0.));
        float grit=hash(floor(surface*490.));
        float cloth=step(finish,0.15);
        float specular=pow(max(dot(normal,normalize(light+vec3(0.,0.,1.))),0.),mix(22.,105.,clamp(finish,0.,1.)));
        vec3 illumination=vec3(.49,.455,.42)+vec3(.55,.55,.54)*diffuse+sky*.105;
        vec3 outColor=color*illumination*(1.+cloth*(grit-.5)*.17);
        outColor+=cloth*sheen*color*.35+specular*(.025+.60*max(finish,0.));
        gl_FragColor=vec4(outColor,1.);
      }`
    this.program = gl.createProgram()
    for (const [type, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, code)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(this.program, shader)
    }
    gl.linkProgram(this.program)
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(this.program))
    gl.useProgram(this.program)
    this.attributes = ['position', 'normal', 'pigment', 'material'].map((name) =>
      gl.getAttribLocation(this.program, name),
    )
    this.angle = gl.getUniformLocation(this.program, 'angle')
    this.buffers = [gl.createBuffer(), gl.createBuffer()]
    this.counts = [0, 0]
    gl.enable(gl.DEPTH_TEST)
  }

  build(settings) {
    const solids = [],
      hairs = []
    const tau = Math.PI * 2
    const unit = (values) => {
      const length = Math.hypot(...values) || 1
      return values.map((value) => value / length)
    }
    const cross = (first, second) => [
      first[1] * second[2] - first[2] * second[1],
      first[2] * second[0] - first[0] * second[2],
      first[0] * second[1] - first[1] * second[0],
    ]
    const difference = (first, second) => first.map((value, index) => value - second[index])
    const cloth = [1, 3, 5].map((offset) => parseInt(settings.color.slice(offset, offset + 2), 16) / 255)
    const ink = [0.105, 0.095, 0.093],
      ribbon = [0.91, 0.31, 0.4],
      pearl = [0.97, 0.9, 0.78]
    const fabric = ['plush', 'shag'].includes(settings.finish)
    const material =
      { plush: 0.01, shag: 0.01, clay: 0.18, vinyl: 0.37, ceramic: 0.64, chrome: 0.86 }[settings.finish] ?? 0.16
    let state = 45491
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      return state / 4294967296
    }
    function patch(pointAt, color, gloss, columns = 64, rows = 44, fibers = 0) {
      const normalAt = (around, down) => {
        const safeDown = Math.max(0.0003, Math.min(0.9997, down))
        const along = difference(pointAt(around + 0.0001, safeDown), pointAt(around - 0.0001, safeDown))
        const across = difference(pointAt(around, safeDown + 0.0001), pointAt(around, safeDown - 0.0001))
        return unit(cross(along, across))
      }
      const grid = []
      for (let row = 0; row <= rows; row++) {
        for (let column = 0; column <= columns; column++) {
          const around = column / columns,
            down = row / rows
          grid.push([...pointAt(around, down), ...normalAt(around, down), ...color, gloss])
        }
      }
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const base = row * (columns + 1) + column,
            below = base + columns + 1
          for (const index of [base, base + 1, below, base + 1, below + 1, below]) solids.push(...grid[index])
        }
      }
      const longPile = settings.finish === 'shag'
      for (let index = 0; index < fibers; index++) {
        const around = random(),
          down = Math.acos(1 - 2 * random()) / Math.PI
        const root = pointAt(around, down),
          normal = normalAt(around, down)
        const length = (0.018 + 0.033 * random()) * (longPile ? 2.65 : 1)
        const wave = Math.sin(root[0] * 32 + root[1] * 10 + Math.sin(root[2] * 19) * 1.4)
        const direction = unit([
          normal[0] + 0.42 * wave + 0.38 * (random() - 0.5),
          normal[1] - (longPile ? 1.04 : 0.42) + 0.35 * (random() - 0.5),
          normal[2] + 0.28 * wave,
        ])
        const bend = longPile ? 0.041 : 0.008
        const tone = 0.8 + random() * 0.32
        const start = root.map((value, axis) => value - normal[axis] * 0.003)
        const mid = root.map((value, axis) => value + length * direction[axis] * 0.55)
        const tip = root.map((value, axis) => value + length * direction[axis] - (axis === 1 ? bend : 0))
        const addHair = (position, gain) =>
          hairs.push(...position, ...normal, ...color.map((value) => value * tone * gain), 0.01)
        addHair(start, 0.88)
        addHair(mid, 1)
        addHair(mid, 1)
        addHair(tip, 1.15)
      }
    }
    function oval(center, size, color, gloss, roll = 0, fibers = 0) {
      patch(
        (around, down) => {
          const phi = tau * around,
            theta = Math.PI * down
          const side = size[0] * Math.sin(theta) * Math.cos(phi),
            up = size[1] * Math.cos(theta)
          return [
            center[0] + Math.cos(roll) * side - Math.sin(roll) * up,
            center[1] + Math.sin(roll) * side + Math.cos(roll) * up,
            center[2] + size[2] * Math.sin(theta) * Math.sin(phi),
          ]
        },
        color,
        gloss,
        40,
        30,
        fibers,
      )
    }
    function cord(path, radius, pigment, gloss, segments = 32) {
      patch(
        (around, down) => {
          const center = path(down)
          const tangent = unit(difference(path(Math.min(1, down + 0.001)), path(Math.max(0, down - 0.001))))
          const side = unit(cross(tangent, Math.abs(tangent[2]) > 0.95 ? [0, 1, 0] : [0, 0, 1]))
          const up = unit(cross(tangent, side))
          return center.map(
            (value, axis) => value + radius * (side[axis] * Math.cos(around * tau) + up[axis] * Math.sin(around * tau)),
          )
        },
        pigment,
        gloss,
        10,
        segments,
      )
    }
    const profiles = {
      cloud: [0.88, 0.74, 0.68],
      bunny: [0.68, 0.59, 0.61],
      fox: [0.73, 0.67, 0.61],
      sprout: [0.73, 0.73, 0.62],
      pebble: [0.86, 0.61, 0.66],
      orb: [0.74, 0.72, 0.72],
      bean: [0.65, 0.83, 0.61],
      capsule: [0.61, 0.86, 0.59],
    }
    const form = settings.form,
      [wide, tall, deep] = profiles[form] || profiles.cloud
    const centerY = form === 'bunny' ? -0.32 : -0.2
    const cloudContour = Array.from({ length: 361 }, (_, degree) => {
      const dx = Math.cos((degree * Math.PI) / 180),
        dy = Math.sin((degree * Math.PI) / 180)
      let radius = 0.72
      for (const [cx, cy, rx, ry] of [
        [0, 0, 0.85, 0.86],
        [-0.39, 0.43, 0.51, 0.51],
        [0.38, 0.45, 0.51, 0.5],
        [-0.52, -0.13, 0.49, 0.55],
        [0.51, -0.13, 0.5, 0.54],
        [0, -0.5, 0.54, 0.54],
      ]) {
        const coefficient = (dx / rx) ** 2 + (dy / ry) ** 2,
          offset = (dx * cx) / rx ** 2 + (dy * cy) / ry ** 2
        const discriminant = offset * offset - coefficient * ((cx / rx) ** 2 + (cy / ry) ** 2 - 1)
        if (discriminant < 0) continue
        const edge = (offset + Math.sqrt(discriminant)) / coefficient
        const blend = Math.max(0, 0.14 - Math.abs(radius - edge))
        radius = Math.max(radius, edge) + (blend * blend) / 0.56
      }
      return radius
    })
    function body(around, down) {
      const phi = around * tau,
        theta = down * Math.PI,
        height = Math.cos(theta),
        ring = Math.sin(theta)
      const side = ring * Math.cos(phi),
        depth = ring * Math.sin(phi)
      if (form === 'cloud') {
        const degrees = ((Math.atan2(height, side) * 180) / Math.PI + 360) % 360,
          slot = Math.floor(degrees)
        const edge = cloudContour[slot] + (cloudContour[slot + 1] - cloudContour[slot]) * (degrees - slot)
        const contour = 1 + (edge - 1) * Math.min(1, 1.6 * (side * side + height * height))
        const depthShape = depth * (1 + 0.024 * Math.cos(side * 5.1) * Math.cos(height * 4.4))
        return [wide * side * contour, centerY + tall * height * contour, deep * depthShape]
      }
      const round = (value) => Math.sign(value) * Math.pow(Math.abs(value), form === 'orb' ? 1 : 0.87)
      const pear = form === 'bunny' ? 1 - 0.13 * height : 1
      return [
        wide * round(side) * pear + (form === 'bean' ? 0.18 * height * height : 0),
        centerY + tall * round(height),
        deep * round(depth) * pear,
      ]
    }
    patch(body, cloth, material, 88, 62, fabric ? 64000 : 0)
    if (form === 'bunny' || form === 'fox') {
      for (const sign of [-1, 1]) {
        const rabbit = form === 'bunny'
        const base = [sign * 0.29, rabbit ? 0.61 : 0.43, -0.09]
        oval(
          base,
          [rabbit ? 0.17 : 0.23, rabbit ? 0.58 : 0.33, 0.16],
          cloth,
          material,
          -sign * 0.16,
          fabric ? 11500 : 0,
        )
        oval(
          [base[0] + sign * 0.018, base[1] - 0.052, 0.098],
          [0.073, rabbit ? 0.3 : 0.17, 0.04],
          rabbit ? [0.94, 0.58, 0.65] : pearl,
          0.12,
          -sign * 0.16,
        )
      }
    }
    if (form === 'sprout') {
      oval([-0.18, 0.66, 0], [0.3, 0.11, 0.14], [0.39, 0.64, 0.38], 0.2, -0.55)
      oval([0.17, 0.7, 0], [0.26, 0.12, 0.15], [0.53, 0.72, 0.4], 0.2, 0.54)
    }
    for (const sign of [-1, 1]) {
      const posX = sign * wide * 0.31,
        posY = centerY + 0.025
      let surface = 0,
        best = Infinity
      for (let col = 0; col <= 100; col++)
        for (let row = 27; row < 35; row++) {
          const point = body(col / 200, row / 60)
          const delta = Math.abs(point[0] - posX) + Math.abs(point[1] - posY)
          if (delta < best) {
            best = delta
            surface = point[2]
          }
        }
      const eyeColor = cloth.map((value) => value * 0.79)
      oval([posX, posY, surface - 0.01], [0.061, 0.081, 0.047], eyeColor, 0.13, 0)
      oval([posX, posY + 0.008, surface + 0.05], [0.055, 0.071, 0.049], [0.12, 0.085, 0.069], 0.78)
      oval([posX - 0.014, posY + 0.031, surface + 0.092], [0.011, 0.012, 0.004], [1, 0.97, 0.87], 0.45)
      if (settings.accessory === 'hat' && sign === 1) {
        const radius = 0.135,
          gold = [0.72, 0.54, 0.24]
        cord(
          (time) => [
            posX + radius * Math.cos(tau * time),
            posY + radius * Math.sin(tau * time),
            surface + 0.082 - 0.036 * Math.cos(tau * time),
          ],
          0.009,
          gold,
          0.52,
          64,
        )
        cord(
          (time) => [
            posX + 0.088 + 0.37 * time,
            posY - 0.11 - 0.43 * time + 0.06 * time * time,
            surface + 0.063 - 0.59 * time ** 1.45,
          ],
          0.004,
          gold,
          0.42,
        )
      }
      if (form === 'bunny' && settings.accessory === 'bow') {
        for (const lash of [0, 1])
          cord(
            (time) => [
              posX + sign * (0.025 + (0.052 + lash * 0.012) * time),
              posY + 0.054 + (0.056 - lash * 0.022) * time,
              surface + 0.088 - 0.018 * time,
            ],
            0.006,
            ink,
            0.18,
            8,
          )
      }
    }
    if (form === 'bunny' || form === 'fox')
      oval([0, centerY - 0.103, deep + 0.053], [0.041, 0.03, 0.032], [0.91, 0.58, 0.58], 0.36)
    const top = centerY + tall
    if (settings.accessory === 'hat') {
      const roll = -0.15,
        hatY = top - 0.022
      const profile = [
        [0.004, 0.018],
        [0.34, 0.018],
        [0.47, 0.038],
        [0.49, 0.057],
        [0.475, 0.083],
        [0.29, 0.093],
        [0.265, 0.115],
        [0.243, 0.406],
        [0.25, 0.455],
        [0.235, 0.478],
        [0.03, 0.479],
        [0.002, 0.477],
      ]
      const lathe = (section, pigment, gloss) => {
        patch(
          (around, down) => {
            const step = (1 - down) * (section.length - 1),
              index = Math.min(section.length - 2, Math.floor(step)),
              blend = step - index
            const radius = 1.12 * (section[index][0] * (1 - blend) + section[index + 1][0] * blend)
            const up = 1.14 * (section[index][1] * (1 - blend) + section[index + 1][1] * blend),
              side = radius * Math.cos(around * tau)
            return [
              -0.055 + side * Math.cos(roll) - up * Math.sin(roll),
              hatY + side * Math.sin(roll) + up * Math.cos(roll),
              -0.025 + radius * 0.94 * Math.sin(around * tau),
            ]
          },
          pigment,
          gloss,
          80,
          (section.length - 1) * 2,
        )
      }
      lathe(profile, [0.115, 0.105, 0.125], 0.38)
      lathe(
        [
          [0.264, 0.111],
          [0.272, 0.12],
          [0.267, 0.168],
          [0.261, 0.178],
        ],
        [0.24, 0.205, 0.23],
        0.42,
      )
    }
    if (settings.accessory === 'bow') {
      for (const sign of [-1, 1]) {
        patch(
          (around, down) => {
            const theta = down * Math.PI,
              phi = around * tau,
              along = (1 - Math.cos(theta)) * 0.5
            const fullness = Math.sin(theta) * (0.052 + 0.135 * along),
              side = sign * (0.015 + along * 0.29)
            const up = fullness * Math.cos(phi),
              front = fullness * 0.6 * Math.sin(phi) * sign
            return [0.02 + side, top + 0.055 + along * 0.115 + up, 0.24 + front + 0.032 * Math.cos(theta * 2)]
          },
          ribbon,
          0.35,
          44,
          32,
        )
      }
      oval([0.02, top + 0.085, 0.27], [0.071, 0.089, 0.082], [0.87, 0.255, 0.33], 0.32, -0.1)
      oval([-0.056, top - 0.029, 0.276], [0.043, 0.14, 0.028], ribbon, 0.33, -0.55)
      oval([0.094, top - 0.04, 0.282], [0.048, 0.16, 0.027], ribbon, 0.33, 0.38)
    }
    if (settings.accessory === 'antenna') {
      oval([0, top + 0.13, 0], [0.027, 0.18, 0.027], ink, 0.28)
      oval([0, top + 0.32, 0], [0.105, 0.105, 0.105], pearl, 0.43)
    }
    if (settings.accessory === 'headphones') {
      patch(
        (around, down) => {
          const arc = Math.PI * down,
            tube = tau * around,
            radius = 0.045 * Math.cos(tube)
          return [
            (wide + radius) * Math.cos(arc),
            centerY + (tall + 0.09 + radius) * Math.sin(arc),
            -0.035 + 0.06 * Math.sin(tube),
          ]
        },
        ink,
        0.4,
      )
      for (const sign of [-1, 1]) oval([sign * wide, centerY + 0.045, 0], [0.14, 0.245, 0.19], ink, 0.43)
    }
    if (settings.accessory === 'satellites') {
      oval([-1.0, 0.57, 0.02], [0.105, 0.105, 0.105], pearl, 0.56)
      oval([1.02, -0.39, -0.03], [0.077, 0.077, 0.077], pearl, 0.56)
    }
    for (const [index, values] of [solids, hairs].entries()) {
      this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffers[index])
      this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(values), this.gl.STATIC_DRAW)
      this.counts[index] = values.length / 10
    }
    this.baseSamples = []
    for (let row = 34; row <= 60; row++)
      for (let column = 0; column < 72; column++) this.baseSamples.push(body(column / 72, row / 60))
  }

  paint(yaw, pitch) {
    const gl = this.gl
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform2f(this.angle, (Number(yaw) * Math.PI) / 180, (Number(pitch) * Math.PI) / 180)
    this.buffers.forEach((buffer, index) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      this.attributes.forEach((attribute, slot) => {
        gl.enableVertexAttribArray(attribute)
        gl.vertexAttribPointer(attribute, slot === 3 ? 1 : 3, gl.FLOAT, false, 40, slot * 12)
      })
      gl.drawArrays(index ? gl.LINES : gl.TRIANGLES, 0, this.counts[index])
    })
  }
  ground(canvas, yaw, pitch) {
    const context = canvas.getContext('2d'),
      size = canvas.width
    const horizontal = (Number(yaw) * Math.PI) / 180,
      vertical = (Number(pitch) * Math.PI) / 180
    let foot = 0
    for (const [side, up, depth] of this.baseSamples) {
      const spun = -Math.sin(horizontal) * side + Math.cos(horizontal) * depth
      const height = Math.cos(vertical) * (up - 0.16) - Math.sin(vertical) * spun
      const z = Math.sin(vertical) * (up - 0.16) + Math.cos(vertical) * spun
      foot = Math.max(foot, (0.5 - (0.5 * height) / 1.47 / (1 - 0.075 * z)) * size)
    }
    const sweep = context.createLinearGradient(0, 0, size * 0.24, size)
    sweep.addColorStop(0, '#f6f4ed')
    sweep.addColorStop(1, '#e7e4da')
    context.fillStyle = sweep
    context.fillRect(0, 0, size, size)
    for (const [offset, lift, width, height, opacity] of [
      [0.135, 0.043, 0.335, 0.076, 0.21],
      [0.018, 0.006, 0.222, 0.029, 0.28],
    ]) {
      context.save()
      context.translate((0.5 + offset) * size, foot - lift * size)
      context.rotate(-0.12)
      context.scale(width * size, height * size)
      const shade = context.createRadialGradient(0, 0, 0, 0, 0, 1)
      shade.addColorStop(0, `rgba(61,53,43,${opacity})`)
      shade.addColorStop(0.58, `rgba(63,54,46,${opacity * 0.7})`)
      shade.addColorStop(1, 'rgba(65,55,45,0)')
      context.fillStyle = shade
      context.fillRect(-1, -1, 2, 2)
      context.restore()
    }
  }
}
