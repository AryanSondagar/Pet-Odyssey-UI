import { Component, Input } from '@angular/core';
import { ListingImages } from './listing-images';

@Component({
  selector: 'app-listing-gallery',
  template: `
    <input type="file" #picker multiple hidden accept="image/jpeg,image/png,image/webp" (change)="images.add(picker)">
    <div class="gallery">
      <div *ngFor="let item of images.items; index as i">
        <button type="button" class="thumb" [attr.aria-pressed]="i === images.active"
          [attr.aria-label]="'Preview ' + item.file.name" (click)="images.active = i">
          <img [src]="item.preview" alt="">
        </button>
        <button type="button" class="remove" [attr.aria-label]="'Remove ' + item.file.name"
          (click)="images.remove(i)"><mat-icon>close</mat-icon></button>
      </div>
      <button type="button" class="add" *ngIf="images.items.length < images.limit" (click)="picker.click()">
        <mat-icon>cloud_upload</mat-icon>Add image
      </button>
    </div>
    <small aria-live="polite">{{images.items.length}} of {{images.limit}} images · JPG, PNG, WEBP · Minimum {{images.minimum}}</small>
    <small role="alert" *ngIf="images.message">{{images.message}}</small>
  `,
  styleUrls: ['./gallery.component.scss']
})
export class GalleryComponent {
  @Input({required: true}) images!: ListingImages;
}
