import { AfterViewInit, Component, ElementRef, Input, ViewChild, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { environment } from '../../../../environments/environment';

const publisher = 'ca-pub-3584269412163529';
const consentKey = 'pet-odyssey-ad-consent';

export function advertisingAvailable(document: Document): boolean {
  return environment.production &&
    document.location.origin === 'https://petodyssey1.netlify.app' &&
    /^\d+$/.test(environment.adsenseSlot);
}

export function advertisingChoice(document: Document, choice?: 'allow' | 'decline'): string | null {
  try {
    const storage = document.defaultView?.localStorage;
    if (choice) storage?.setItem(consentKey, choice);
    return storage?.getItem(consentKey) ?? null;
  } catch {
    return null;
  }
}

@Component({
  selector: 'app-display-ad',
  standalone: true,
  template: `
    @if (enabled) {
      <aside aria-label="Advertisement" class="my-4">
        <ins #unit class="adsbygoogle" style="display:block"
          [attr.data-ad-client]="publisher" [attr.data-ad-slot]="slot"
          data-ad-format="auto" data-full-width-responsive="true"></ins>
      </aside>
    }
  `
})
export class DisplayAdComponent implements AfterViewInit {
  private readonly document = inject(DOCUMENT);
  readonly publisher = publisher;
  @Input() slot = environment.adsenseSlot;
  @ViewChild('unit') unit?: ElementRef<HTMLElement>;

  get enabled(): boolean {
    return advertisingAvailable(this.document) && /^\d+$/.test(this.slot) &&
      advertisingChoice(this.document) === 'allow';
  }

  ngAfterViewInit(): void {
    if (!this.unit) return;
    const view = this.document.defaultView as (Window & { adsbygoogle?: object[] }) | null;
    if (!view) return;

    (view.adsbygoogle ??= []).push({});
    if (this.document.getElementById('pet-odyssey-adsense')) return;

    const script = this.document.createElement('script');
    script.id = 'pet-odyssey-adsense';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + publisher;
    this.document.head.append(script);
  }
}
