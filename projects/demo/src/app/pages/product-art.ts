import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const ART: Record<string, { emoji: string; from: string; to: string }> = {
  headphones: { emoji: '🎧', from: '#dbeafe', to: '#bfdbfe' },
  watch: { emoji: '⌚', from: '#fce7f3', to: '#fbcfe8' },
  coffee: { emoji: '☕', from: '#fef3c7', to: '#fde68a' },
  backpack: { emoji: '🎒', from: '#dcfce7', to: '#bbf7d0' },
};

@Component({
  selector: 'demo-product-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="art" [style.background]="bg()" [style.font-size]="size()">{{ art().emoji }}</div>`,
  styles: `.art { display: flex; align-items: center; justify-content: center; border-radius: 12px; aspect-ratio: 4 / 3; }`,
})
export class ProductArt {
  readonly image = input.required<string>();
  readonly large = input(false);
  protected readonly art = computed(() => ART[this.image()] ?? { emoji: '📦', from: '#f1f5f9', to: '#e2e8f0' });
  protected readonly bg = computed(() => `linear-gradient(135deg, ${this.art().from}, ${this.art().to})`);
  protected readonly size = computed(() => (this.large() ? '120px' : '64px'));
}
