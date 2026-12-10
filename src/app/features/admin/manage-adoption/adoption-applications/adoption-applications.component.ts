import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AdminAdoptionService, AdoptionApplication } from '../admin-adoption.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  templateUrl: './adoption-applications.component.html',
  styleUrl: './adoption-applications.component.scss',
})
export class AdoptionApplicationsComponent implements OnInit {
  private readonly adoptionService = inject(AdminAdoptionService);
  private readonly destroyRef = inject(DestroyRef);
  applications: AdoptionApplication[] = [];
  status: 'loading' | 'ready' | 'error' = 'loading';

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.status = 'loading';
    this.adoptionService.getApplications().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ data }) => {
        this.applications = data;
        this.status = 'ready';
      },
      error: () => { this.status = 'error'; },
    });
  }
}
