import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ListingImages } from './listing-images';

@Component({
  selector: 'app-listing-preview',
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.scss']
})
export class PreviewComponent {
  @Input({required: true}) form!: FormGroup;
  @Input({required: true}) kind!: 'product' | 'pet' | 'course';
  @Input() images?: ListingImages;
  @Input() slots: string[] = [];
  expanded = false;

  get completion() {
    // The time picker is a draft. Only added time slots count.
    const fields = Object.keys(this.form.controls).filter(key => key !== 'TimeSlot');
    const valid = fields.filter(key => this.form.controls[key].valid).length;
    const extra = this.images ? this.images.ready : this.slots.length > 0;
    return Math.round(100 * (valid + Number(extra)) / (fields.length + 1));
  }

  get price() {
    const field = {product: 'productPrice', pet: 'petsellingprice', course: 'price'}[this.kind];
    return this.form.controls[field].valid ? this.form.value[field] : null;
  }
}
