import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { OpenDialogComponent } from '@shared/components/open-dialog/open-dialog.component';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent {
  menuOpen = false;
  themes = ['Aurora', 'Ocean', 'Ember', 'Forest', 'Orchid'];
  theme = localStorage.getItem('po-admin-theme') || 'Aurora';
  links = [
    ['dashboard','dashboard','Overview'],
    ['productlist','inventory_2','Products'],
    ['adoptionlist','pets','Pets'],
    ['courselist','school','Courses'],
    ['adoption-applications','assignment','Applications'],
    ['marketplace','add_shopping_cart','Add product'],
    ['adoption','add_circle_outline','Add pet'],
    ['course','library_add','Add course']
  ];
  constructor(private dialog: MatDialog) {}

  setTheme(value: string) {
    this.theme = value;
    localStorage.setItem('po-admin-theme', value);
  }

  logout() {
    this.dialog.open(OpenDialogComponent, {
      width: '360px', maxWidth: 'calc(100vw - 32px)', panelClass: 'logout-dialog'
    });
  }
}
