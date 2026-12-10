import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService } from '@core/services/course.service';
import { UserService } from '@core/services/auth.service';
import { Course } from '@shared/models/course.model';
import { EMPTY, catchError, distinctUntilChanged, map, switchMap } from 'rxjs';


@Component({
  selector: 'app-course',
  templateUrl: './course.component.html',
  styleUrl: './course.component.scss',

})
export class CourseComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  course?: Course;
  loadStatus: 'loading' | 'not-found' | 'error' = 'loading';
  showSlotError: boolean = false;
  selectedSlot?: string;
  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService,
    private routes: Router,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.route.paramMap.pipe(
      map((params) => params.get('id')),
      distinctUntilChanged(),
      switchMap((id) => {
        this.loadStatus = 'loading';
        this.course = undefined;
        this.selectedSlot = undefined;
        this.showSlotError = false;
        if (!id) {
          this.loadStatus = 'not-found';
          return EMPTY;
        }

        return this.courseService.getCourseById(id).pipe(
          catchError((error) => {
            this.loadStatus = error.status === 404 ? 'not-found' : 'error';
            return EMPTY;
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(({ data }) => {
      this.course = data;
      if (!data) this.loadStatus = 'not-found';
    });
  }

  selectSlot(slot: string): void {
    this.selectedSlot = slot;
    this.showSlotError = false;
    this.courseService.setSelectedSlot(slot);
  }

  buyCourse(): void {
    if (!this.course?._id) return;
    if (!this.selectedSlot) {
      this.showSlotError = true;
      return;
    }
    if (!this.userService.requireUserLogin('book course sessions')) {
      return;
    }
    this.routes.navigate(['/payment'], {
      queryParams: { type: 'course', id: this.course._id }
    });
  }
}
