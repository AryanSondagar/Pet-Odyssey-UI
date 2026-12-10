import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import 'src/test-setup';
import { AdoptionApplicationsComponent } from './adoption-applications.component';

describe('AdoptionApplicationsComponent', () => {
  it('shows the submitted form data in an expandable row', () => {
    const fixture = TestBed.configureTestingModule({ imports: [AdoptionApplicationsComponent] })
      .createComponent(AdoptionApplicationsComponent);
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${environment.apiUrl}/api/admin/pets/applications`).flush({ success: true, data: [{
      _id: 'application-1', petId: 'pet-1', petName: 'Milo', name: 'Test Applicant',
      email: 'applicant@example.test', phone: '1234567890', address: '10 Test Street',
      reason: 'I have time to care for Milo.', isAdult: true, hasPets: false,
      status: 'pending', createdAt: '2026-12-08T12:00:00Z',
    }] });
    fixture.detectChanges();

    const row: HTMLDetailsElement = fixture.nativeElement.querySelector('details');
    expect(row.querySelector('summary')?.textContent).toContain('Test Applicant');
    expect(row.querySelector('summary')?.textContent).toContain('Milo');
    expect(row.open).toBeFalse();
    row.querySelector('summary')?.click();
    expect(row.open).toBeTrue();
    expect(Array.from(row.querySelectorAll('dd'), (field) => field.textContent?.trim())).toEqual([
      'applicant@example.test', '1234567890', 'Yes', 'No', '10 Test Street', 'I have time to care for Milo.',
    ]);
    http.verify();
  });
});
