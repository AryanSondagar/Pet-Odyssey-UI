import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterModule, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { environment } from 'src/environments/environment';
import 'src/test-setup';

import { CourseComponent } from './course.component';

describe('CourseComponent', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;
  const courseUrl = `${environment.apiUrl}/api/courses/course-1`;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CourseComponent],
      imports: [RouterModule],
      providers: [provideRouter([{ path: 'training/:id', component: CourseComponent }])],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('renders course details from the unwrapped API response', async () => {
    await harness.navigateByUrl('/training/course-1', CourseComponent);
    expect(harness.routeNativeElement?.textContent).toContain('Loading course details');

    http.expectOne(courseUrl).flush({
      _id: 'course-1', category: 'Group Seminar', city: 'Pune', state: 'Maharashtra',
      courseDate: '2030-06-03T12:00:00Z', price: 1500, timeSlot: ['10:00 AM', '2:00 PM'],
    });
    harness.detectChanges();

    const page = harness.routeNativeElement;
    expect(page?.querySelector('.ch-title')?.textContent).toBe('Group Seminar');
    expect(page?.querySelector('.ch-meta')?.textContent).toContain('Pune, Maharashtra');
    expect(page?.querySelector('.ch-meta')?.textContent).toContain('June');
    expect(page?.querySelector('.bc-price')?.textContent).toContain('₹1,500');
    expect(Array.from(page?.querySelectorAll('.slot-btn') ?? [], (button) => button.textContent.trim()))
      .toEqual(['10:00 AM', '2:00 PM']);
  });

  it('shows a not-found message without rendering a booking form', async () => {
    await harness.navigateByUrl('/training/course-1', CourseComponent);
    http.expectOne(courseUrl).flush({}, { status: 404, statusText: 'Not Found' });
    harness.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain('Course not found');
    expect(harness.routeNativeElement?.querySelector('.bc-book-btn')).toBeNull();
  });
});
