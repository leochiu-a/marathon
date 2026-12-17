import * as THREE from 'three'

const DAWN = { sun: new THREE.Vector3(0.8, 0.4, 0.5).normalize(), haze: new THREE.Color(1.05, 0.66, 0.5), light: new THREE.Color(0xffbf80), above: new THREE.Color(0xb4c2f4), below: new THREE.Color(0x9a7460) }
const DAY = { sun: new THREE.Vector3(0.42, 0.72, 0.62).normalize(), haze: new THREE.Color(0.72, 0.86, 0.98), light: new THREE.Color(0xfff0d6), above: new THREE.Color(0xaccdf6), below: new THREE.Color(0x8f8b78) }

export function sky(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const SUN = DAWN.sun.clone(), HAZE = DAWN.haze.clone()
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN }, uHaze: { value: HAZE }, uDay: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w*.99999; }',
    fragmentShader: /* glsl */ `
      varying vec3 vDir; uniform vec3 uSun; uniform vec3 uHaze; uniform float uDay;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){
        vec3 d = normalize(vDir); float y = max(d.y, 0.);
        float toSun = max(dot(normalize(d.xz), normalize(uSun.xz)), -1.)*.5+.5;
        vec3 low = mix(vec3(1.45,.8,.55), vec3(1.5,.9,.45), toSun);
        vec3 mid = mix(vec3(1.1,.72,.78), vec3(1.3,.9,.7), toSun);
        vec3 top = mix(vec3(.36,.52,.9), vec3(.13,.36,.86), uDay);
        low = mix(low, vec3(.66,.86,1.06), uDay); mid = mix(mid, vec3(.36,.64,1.02), uDay);
        vec3 c = mix(uHaze, low, smoothstep(0.,.09,y)); c = mix(c, mid, smoothstep(.06,.26,y)); c = mix(c, top, smoothstep(.14,.62,y));
        vec2 q = d.xz/(y+.16);
        float cl = smoothstep(.48,.82, fbm(q*vec2(.9,1.7)+3.)) * smoothstep(.03,.2,y) * (1.-smoothstep(.6,1.,y)*.5);
        c = mix(c, mix(mix(vec3(1.5,.95,.74), vec3(1.6,1.2,.85), toSun), vec3(1.5,1.5,1.5), uDay), cl*.6);
        float s = max(dot(d, uSun), 0.);
        c += mix(vec3(1.,.62,.3), vec3(.5,.45,.35), uDay)*(pow(s,8.)*.22 + pow(s,90.)*.6) + vec3(1.,.85,.6)*smoothstep(.9993,.9997,s)*6.;
        gl_FragColor = vec4(c,1.);
      }`,
  })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), mat)
  dome.frustumCulled = false; dome.renderOrder = -1
  const probe = new THREE.Scene(); probe.add(dome)
  const pm = new THREE.PMREMGenerator(renderer)
  let env: THREE.WebGLRenderTarget | null = null
  const relight = () => { const old = env; dome.position.set(0, 0, 0); probe.add(dome); env = pm.fromScene(probe, 0.03, 1, 2000); scene.environment = env.texture; scene.add(dome); old?.dispose() }
  scene.environmentIntensity = 0.5; relight()
  scene.fog = new THREE.Fog(HAZE, 60, 700)

  const sun = new THREE.DirectionalLight(0xffbf80, 6.2)
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3
  const c = sun.shadow.camera, R = 44; c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = 1; c.far = 240
  const fill = new THREE.HemisphereLight(DAWN.above, DAWN.below, 0.75), fog = scene.fog as THREE.Fog
  scene.add(sun, sun.target, fill)
  let day = 0, lit = 0
  return {
    get day() { return day },
    /** 0 = first light, 1 = clear morning. The environment map follows in small steps. */
    setDay(t: number) {
      if (Math.abs(t - day) < 0.0005) return
      day = t; mat.uniforms.uDay.value = t
      SUN.copy(DAWN.sun).lerp(DAY.sun, t).normalize(); HAZE.copy(DAWN.haze).lerp(DAY.haze, t); fog.color.copy(HAZE); fog.far = 700 + 350 * t; fog.near = 60 + 50 * t
      sun.color.copy(DAWN.light).lerp(DAY.light, t); sun.intensity = 6.2 - 1.2 * t; fill.color.copy(DAWN.above).lerp(DAY.above, t); fill.groundColor.copy(DAWN.below).lerp(DAY.below, t)
      if (Math.abs(t - lit) > 0.06) { lit = t; relight() }
    },
    /** Keeps the crisp shadow area around the action, snapped to texels so edges don't shimmer. */
    follow(x: number, y: number, z: number) {
      const step = (2 * R) / 2048 * 8
      sun.target.position.set(Math.round(x / step) * step, y, Math.round(z / step) * step)
      sun.position.copy(sun.target.position).addScaledVector(SUN, 120)
    },
    move(cam: THREE.Vector3) { dome.position.copy(cam) },
  }
}
