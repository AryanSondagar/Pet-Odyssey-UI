import { DestroyRef, inject } from '@angular/core';

export class ListingImages {
  readonly items: { file: File; preview: string }[] = [];
  readonly limit = 5;
  active = 0;
  message = '';

  constructor(readonly minimum: number) {
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  get ready() { return this.items.length >= this.minimum; }

  add(input: HTMLInputElement) {
    this.message = '';
    for (const file of Array.from(input.files ?? [])) {
      if (this.items.length >= this.limit) {
        this.message = 'Only the first five images were added.';
        break;
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        this.message = 'Unsupported files skipped. Use JPG, PNG or WEBP.';
        continue;
      }
      this.items.push({file, preview: URL.createObjectURL(file)});
    }
    input.value = '';
  }

  remove(index: number) {
    URL.revokeObjectURL(this.items[index].preview);
    this.items.splice(index, 1);
    if (index < this.active || this.active >= this.items.length) {
      this.active = Math.max(0, this.active - 1);
    }
    this.message = '';
  }

  clear() {
    while (this.items.length) this.remove(this.items.length - 1);
    this.message = '';
  }
}
