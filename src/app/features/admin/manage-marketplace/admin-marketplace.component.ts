import { ListingImages } from '../listing/listing-images';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MarketplaceForm } from '@shared/models/marketplace.model';
import { AdminMarketplaceService } from './admin-marketplace.service';
import { AlertService } from '@core/services/alert.service';

@Component({
  selector: 'app-admin-marketplace',
  templateUrl: './admin-marketplace.component.html',
  styleUrls: ['./admin-marketplace.component.scss']
})
export class AdminMarketplaceComponent implements OnInit {

  marketplaceForm!: FormGroup;
  readonly images = new ListingImages(1);
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private marketplaceService: AdminMarketplaceService,
    private alert: AlertService
  ) {}

  ngOnInit(): void {
    this.marketplaceForm = this.fb.group({
      productName: ['', Validators.required],
      productCategory: ['', Validators.required],
      productPrice: [null, Validators.required],
      productStock: [null, Validators.required],
      productDescription: ['', Validators.required]
    });
  }


  onSubmit() {
    if (this.marketplaceForm.invalid || !this.images.ready || this.isSubmitting) return;
    this.isSubmitting = true;

    const newProduct: MarketplaceForm = {
      _id: '',
      productName: this.marketplaceForm.get('productName')?.value,
      productCategory: this.marketplaceForm.get('productCategory')?.value,
      productPrice: this.marketplaceForm.get('productPrice')?.value,
      productStock: this.marketplaceForm.get('productStock')?.value,
      productDescription: this.marketplaceForm.get('productDescription')?.value,
      images: this.images.items.map(f => f.file)
    };

    this.marketplaceService.addProduct(newProduct).subscribe({
      next: () => {
        this.alert.ShowSuccess('Product added successfully!');
        this.marketplaceForm.reset();
        this.images.clear();
        this.isSubmitting = false;
      },
      error: err => {
        console.error(err);
        this.isSubmitting = false;
        alert('Error while adding product!');
      }
    });
  }
}