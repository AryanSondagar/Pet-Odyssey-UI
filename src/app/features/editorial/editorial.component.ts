import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { advertisingAvailable, advertisingChoice, DisplayAdComponent } from '@shared/components/display-ad/display-ad.component';
import { guides } from './guides';

@Component({
  standalone: true,
  imports: [RouterLink, DisplayAdComponent],
  templateUrl: './editorial.component.html',
  styles: [`
    :host { display: block; }
    .reading { max-width: 48rem; margin: auto; padding: 2rem 1.25rem 4rem; }
    nav { display: flex; flex-wrap: wrap; gap: .75rem 1.25rem; margin-bottom: 2.5rem; }
    section, li { margin-bottom: 1.25rem; }
    h2 { font-size: 1.35rem; margin-top: 1.5rem; }
    p { line-height: 1.7; }
  `]
})
export class EditorialComponent {
  private readonly document = inject(DOCUMENT);
  readonly page = inject(ActivatedRoute).snapshot.data['page'];
  readonly guides = guides;
  readonly adsAvailable = advertisingAvailable(this.document);
  choice = advertisingChoice(this.document);

  saveChoice(choice: 'allow' | 'decline'): void {
    this.choice = advertisingChoice(this.document, choice);
    if (choice === 'decline' || this.choice === choice) this.document.location.reload();
  }
}
