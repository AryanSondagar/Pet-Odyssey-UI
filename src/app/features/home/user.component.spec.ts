import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpTestingController } from '@angular/common/http/testing';
import { RouterModule } from '@angular/router';
import { environment } from 'src/environments/environment';
import 'src/test-setup';

import { UserComponent } from './user.component';

describe('UserComponent', () => {
  let component: UserComponent;
  let fixture: ComponentFixture<UserComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UserComponent],
      imports: [RouterModule],
      schemas: [NO_ERRORS_SCHEMA],
    });
    fixture = TestBed.createComponent(UserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters upcoming sessions from the cards and links to the correct booking details', () => {
    const http = TestBed.inject(HttpTestingController);
    const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const course = { city: 'Pune', state: 'Maharashtra', courseDate: future };
    http.expectOne(`${environment.apiUrl}/api/courses`).flush({ data: [
      { ...course, _id: 'observe-upcoming', category: 'Without Dog (Observe)', price: 700 },
      { ...course, _id: 'group-upcoming', category: 'Group Seminar', price: 1500 },
      { ...course, _id: 'group-past', category: 'Group Seminar', price: 500, courseDate: '2024-01-01' },
    ] });
    fixture.detectChanges();

    const page: HTMLElement = fixture.nativeElement;
    const cards = Array.from(page.querySelectorAll<HTMLElement>('.price-card'));
    expect(cards[1].querySelector('.pc-price')?.textContent).toContain('₹1,500');
    const sessionLinks = () => Array.from(page.querySelectorAll('.session-link'), (link) => link.getAttribute('href'));

    cards[1].querySelector('button')?.click();
    fixture.detectChanges();
    expect(sessionLinks()).toEqual(['/training/group-upcoming']);
    expect(page.querySelector('.past-session')?.textContent).toContain('Group Seminar');

    cards[0].querySelector('button')?.click();
    fixture.detectChanges();
    expect(sessionLinks()).toEqual(['/training/observe-upcoming']);
    expect(page.querySelector('.past-sessions')).toBeNull();

    cards[2].querySelector('button')?.click();
    fixture.detectChanges();
    expect(page.querySelector('.training-schedule')?.textContent).toContain('No upcoming sessions for this program.');

    page.querySelector<HTMLButtonElement>('.schedule-action')?.click();
    fixture.detectChanges();
    expect(page.querySelectorAll('.session-link').length).toBe(2);
    expect(page.querySelectorAll('.past-session').length).toBe(1);
  });

  it('shows a past-only catalog even when no sessions can be booked', () => {
    TestBed.inject(HttpTestingController).expectOne(`${environment.apiUrl}/api/courses`).flush({ data: [
      { _id: 'past-only', city: 'Pune', state: 'Maharashtra', category: 'Group Seminar', price: 1500, courseDate: '2024-01-01' },
    ] });
    fixture.detectChanges();

    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.training-schedule')?.textContent).toContain('No upcoming training sessions are scheduled.');
    expect(page.querySelector('.past-sessions h4')?.textContent).toBe('Past sessions');
    expect(page.querySelector('.past-session')?.textContent).toContain('Pune, Maharashtra');
    expect(page.querySelector('.training-schedule a')).toBeNull();
  });
});
