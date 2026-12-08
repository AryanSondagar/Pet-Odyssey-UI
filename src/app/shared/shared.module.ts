import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { OpenDialogComponent } from './components/open-dialog/open-dialog.component';

@NgModule({
  declarations: [OpenDialogComponent],
  imports: [CommonModule, MatButtonModule, MatDialogModule],
  exports: [OpenDialogComponent],
})
export class SharedModule {}
