import { Location } from '@angular/common';
import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '@core/services/auth.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-password-reset',
  templateUrl: './password-reset.component.html',
  styleUrls: ['./password-reset.component.scss'],
})
export class PasswordResetComponent {
  readonly isReset: boolean;
  private token: string | null;
  email = '';
  password = '';
  confirmation = '';
  pending = false;
  completed = false;
  invalidLink = false;
  error = '';

  constructor(
    route: ActivatedRoute,
    private location: Location,
    private auth: UserService,
    private destroyRef: DestroyRef,
  ) {
    this.isReset = route.snapshot.data['reset'] === true;
    this.token = route.snapshot.fragment;
    this.invalidLink = this.isReset && !/^[A-Za-z0-9_-]{43}$/.test(this.token ?? '');
  }

  requestReset(): void {
    if (this.pending) return;
    this.error = '';
    this.pending = true;

    this.auth.requestPasswordReset(this.email.trim()).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.pending = false),
    ).subscribe({
      next: () => this.completed = true,
      error: ({ status }) => {
        this.error = status === 429
          ? 'Too many reset requests. Try again later.'
          : 'We couldn’t request a reset link. Try again later.';
      },
    });
  }

  resetPassword(): void {
    if (this.pending || this.invalidLink || !this.token) return;
    if (this.password !== this.confirmation) {
      this.error = 'Passwords must match.';
      return;
    }
    if (new TextEncoder().encode(this.password).length > 72) {
      this.error = 'Use a shorter password. Some characters take up more space.';
      return;
    }

    this.error = '';
    this.pending = true;
    this.auth.resetPassword(this.token, this.password).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.pending = false),
    ).subscribe({
      next: () => {
        this.clearResetDetails();
        this.completed = true;
      },
      error: ({ status }) => {
        if (status === 400) {
          this.clearResetDetails();
          this.invalidLink = true;
          return;
        }
        this.error = status === 429
          ? 'Too many reset attempts. Try again later.'
          : 'We couldn’t reset your password. Try again later.';
      },
    });
  }

  private clearResetDetails(): void {
    this.token = null;
    this.password = '';
    this.confirmation = '';
    this.location.replaceState('/UserLogin/reset-password');
  }
}
