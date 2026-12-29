import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ThemeService } from './core/services/theme.service';
import { UserService } from './core/services/auth.service';


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  constructor(private themeService: ThemeService, private userService: UserService) { }
  private readonly router = inject(Router);
  private readonly meta = inject(Meta);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      if (!(event instanceof NavigationEnd)) return;
      let route = this.router.routerState.snapshot.root;
      while (route.firstChild) route = route.firstChild;
      this.meta.updateTag({
        name: 'description',
        content: route.data['page']?.description ??
          'Explore pet adoption, training, and pet supplies with Pet Odyssey.'
      });
    });
    this.themeService.initializeTheme();
    this.userService.restoreSession().subscribe({
      error: (error) => console.error('Unable to restore authentication session:', error)
    });
  }
}
