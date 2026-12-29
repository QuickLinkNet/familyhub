import * as THREE from 'three';
import s from './hud.module.css';

export interface Tag { at: THREE.Vector3; text: string; sub?: string; tone: 'goal' | 'light' | 'flag' | 'bad' | 'talk' | 'greeting'; tap?: () => void }

/** Schilder in der Welt: Punkt aus der Szene auf den Bildschirm rechnen, in jedem Bild neu. */
export class Tags {
  private readonly items = new Map<string, { el: HTMLElement; tag: Tag; /** Abstand zum Bildrand in Prozent, bei Sprechblasen ihre halbe Breite. */ edge: number }>();
  private readonly root: HTMLElement;
  constructor(root: HTMLElement) { this.root = root; }
  set(id: string, tag: Tag | null): void {
    let item = this.items.get(id);
    if (!tag) { item?.el.remove(); this.items.delete(id); return; }
    if (!item) {
      const el = document.createElement(tag.tap ? 'button' : 'div');
      this.root.prepend(el);
      item = { el, tag, edge: 7 };
      el.addEventListener('click', () => this.items.get(id)?.tag.tap?.());
      this.items.set(id, item);
    }
    item.tag = tag;
    item.el.className = `${s.tag} ${s[tag.tone] ?? ''}`;
    item.el.innerHTML = `<b>${tag.text}</b>${tag.sub ? `<span>${tag.sub}</span>` : ''}`;
    if (tag.tone === 'talk') item.edge = (item.el.offsetWidth / this.root.clientWidth) * 50 + 1.5;
  }
  place(camera: THREE.Camera): void {
    const v = new THREE.Vector3();
    for (const { el, tag, edge } of this.items.values()) {
      v.copy(tag.at).project(camera);
      el.style.visibility = v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05 ? 'hidden' : '';
      el.style.left = `${Math.min(100 - edge, Math.max(edge, (v.x + 1) * 50))}%`;
      el.style.top = `${(1 - v.y) * 50}%`;
    }
  }
}
