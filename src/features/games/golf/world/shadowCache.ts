import * as THREE from 'three';

/**
 * Schatten der Insel einmal rechnen und behalten. Danach wird nur noch das kleine Feld um die Figuren
 * aus der Kopie zurückgeholt und mit ihnen neu gezeichnet: kostet fast nichts und läuft in jedem Bild.
 */
export class ShadowCache {
  private copy: THREE.WebGLRenderTarget | null = null;
  private patched = false;
  private box: [number, number, number, number] = [0, 0, 0, 0];
  private resting: THREE.Object3D[] = [];
  private last: [THREE.Object3D[], THREE.Vector3, number, () => void] | null = null;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly sun: THREE.DirectionalLight;
  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, sun: THREE.DirectionalLight) { this.renderer = renderer; this.scene = scene; this.sun = sun; }

  /** Sonne wandert: alles wirft wieder selbst Schatten, bis erneut festgehalten wird. */
  thaw(): void {
    this.copy?.dispose(); this.copy = null;
    for (const o of this.resting) o.castShadow = true;
    this.resting = [];
  }
  refreeze(): void { if (this.last) this.bake(...this.last); }
  /** Die Figuren sind umgezogen: alten Platz sauber zurückholen, ab jetzt den neuen auffrischen. */
  move(center: THREE.Vector3, radius: number): void {
    if (this.last) { this.last[1] = center.clone(); this.last[2] = radius; }
    const map = this.sun.shadow.map;
    if (!this.copy || !map) return;
    this.blit(this.copy, map, [0, 0, map.width, map.width]);
    this.box = this.area(center, radius);
  }
  private area(center: THREE.Vector3, radius: number): [number, number, number, number] {
    const cam = this.sun.shadow.camera, size = this.sun.shadow.map!.width, p = center.clone().project(cam), r = Math.ceil((radius / (cam.right - cam.left)) * size);
    const x = Math.round((p.x * 0.5 + 0.5) * size), y = Math.round((p.y * 0.5 + 0.5) * size);
    return [Math.max(0, x - r), Math.max(0, y - r), Math.min(size, x + r), Math.min(size, y + r)];
  }

  /** Alles Unbewegte festhalten. `moving` sind die Figuren, `center` und `radius` ihr Platz. */
  bake(moving: THREE.Object3D[], center: THREE.Vector3, radius: number, draw: () => void): void {
    this.thaw();
    this.last = [moving, center, radius, draw];
    const { renderer, sun } = this;
    const seen = moving.map((m) => m.visible);
    for (const m of moving) m.visible = false;
    renderer.shadowMap.needsUpdate = true;
    draw();
    moving.forEach((m, i) => { m.visible = seen[i]; });
    const map = sun.shadow.map!, size = map.width;
    const copy = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    renderer.initRenderTarget(copy);
    this.blit(map, copy, [0, 0, size, size]);
    this.box = this.area(center, radius);
    this.copy = copy;
    const keep = new Set<THREE.Object3D>();
    for (const m of moving) m.traverse((o) => keep.add(o));
    this.scene.traverse((o) => { if (o.castShadow && !keep.has(o) && !(o as THREE.Light).isLight) { o.castShadow = false; this.resting.push(o); } });
    // three leert die Schattenkarte vor jedem Zeichnen. Statt zu leeren holen wir das Feld aus der Kopie.
    if (this.patched) return;
    this.patched = true;
    const clear = renderer.clear.bind(renderer);
    renderer.clear = (color, depth, stencil) => {
      if (this.copy && renderer.getRenderTarget() === sun.shadow.map) this.blit(this.copy, sun.shadow.map!, this.box);
      else clear(color, depth, stencil);
    };
  }

  private blit(from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget, [x0, y0, x1, y1]: [number, number, number, number]): void {
    const { renderer } = this, gl = renderer.getContext() as WebGL2RenderingContext;
    const buffer = (t: THREE.WebGLRenderTarget) => (renderer.properties.get(t) as { __webglFramebuffer: WebGLFramebuffer }).__webglFramebuffer;
    const target = renderer.getRenderTarget();
    renderer.setRenderTarget(null);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buffer(from)); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, buffer(to));
    gl.blitFramebuffer(x0, y0, x1, y1, x0, y0, x1, y1, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    renderer.resetState();
    renderer.setRenderTarget(target);
  }
}
