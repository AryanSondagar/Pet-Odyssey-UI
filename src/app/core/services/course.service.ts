import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { Course } from '../../shared/models/course.model';
import { environment } from 'src/environments/environment';

interface CourseResponse {
  success: boolean;
  data: Course;
}

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly apiUrl = `${environment.apiUrl}/api/courses`;
  private readonly selectedSlotSubject = new BehaviorSubject<string>('');
  readonly selectedSlot$ = this.selectedSlotSubject.asObservable();

  constructor(private http: HttpClient) {}

  getAllCourses(): Observable<{ success: boolean; count: number; data: Course[] }> {
    return this.http.get<{ success: boolean; count: number; data: Course[] }>(this.apiUrl);
  }

  getCourseById(id: string): Observable<CourseResponse> {
    return this.http.get<Course | CourseResponse>(`${this.apiUrl}/${id}`).pipe(
      map((response) => 'data' in response ? response : { success: true, data: response })
    );
  }

  setSelectedSlot(slot: string): void {
    this.selectedSlotSubject.next(slot);
  }

  getSelectedSlot(): string {
    return this.selectedSlotSubject.getValue();
  }
}
