import { TestBed } from '@angular/core/testing';
import { FormBuilder, Validators } from '@angular/forms';
import { ListingImages } from './listing-images';
import { PreviewComponent } from './preview.component';

describe('Admin listing preview', () => {
  const fb = new FormBuilder();

  it('counts a saved course slot, not the initial picker values', () => {
    const preview = new PreviewComponent();
    preview.kind = 'course';
    preview.form = fb.group({price: [0, Validators.required], TimeSlot: fb.group({hours: 1})});
    expect(preview.price).toBe(0);
    expect(preview.completion).toBe(50);
    preview.slots.push('01 : 00 AM');
    expect(preview.completion).toBe(100);
    preview.slots.pop();
    expect(preview.completion).toBe(50);
  });

  it('appends photos in order, caps at five and releases removed previews', () => {
    const images = TestBed.runInInjectionContext(() => new ListingImages(3));
    const revoke = spyOn(URL, 'revokeObjectURL').and.callThrough();
    const add = (...names: string[]) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      const transfer = new DataTransfer();
      names.forEach(name => transfer.items.add(new File(['image'], name, {type: 'image/png'})));
      input.files = transfer.files;
      images.add(input);
    };
    add('a', 'b');
    expect(images.ready).toBeFalse();
    add('c', 'd', 'e', 'f');
    expect(images.ready).toBeTrue();
    expect(images.items.map(item => item.file.name)).toEqual(['a','b','c','d','e']);
    images.active = 4;
    images.remove(0);
    expect(images.items[images.active].file.name).toBe('e');
    images.clear();
    expect(revoke).toHaveBeenCalledTimes(5);
    expect(images.active).toBe(0);
    expect(images.ready).toBeFalse();
  });
});
