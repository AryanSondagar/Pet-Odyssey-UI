import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { catchError, forkJoin, map, of } from 'rxjs';
import { AdminMarketplaceService } from '../manage-marketplace/admin-marketplace.service';
import { AdminCourseService } from '../manage-courses/admin-course.service';
import { AdminAdoptionService } from '../manage-adoption/admin-adoption.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  private cd = inject(ChangeDetectorRef);
  focus = 0;

  select(index: number) {
    const update = () => {
      this.focus = index;
      this.cd.detectChanges();
    };
    const page = document as Document & { startViewTransition?: (update: () => void) => unknown };
    if (page.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      page.startViewTransition(update);
    } else {
      update();
    }
  }

  reload() { this.focus = 0; this.data = this.load(); }
  labels = ['All', 'Products', 'Pets', 'Courses'];
  links = ['productlist','adoptionlist','courselist'];
  colors = ['#b6adff','#63e6df','#ff99cf'];
  private requests = forkJoin([
    inject(AdminMarketplaceService).getAllProduct().pipe(map(r => r.products), catchError(() => of(null))),
    inject(AdminAdoptionService).getAllAdoptionPet().pipe(map(r => r.data), catchError(() => of(null))),
    inject(AdminCourseService).getAllCourses().pipe(map(r => r.data), catchError(() => of(null)))
  ]);
  data = this.load();
  private load() { return this.requests.pipe(map(groups => {
    const counts = groups.map(items => items?.length ?? null);
    const total = counts.reduce<number>((sum,n) => sum + (n ?? 0),0);
    const first = 100 * (counts[0] ?? 0) / (total || 1);
    const second = first + 100 * (counts[1] ?? 0) / (total || 1);
    const low = groups[0]?.filter(p => Number(p.productStock) <= 5)
      .sort((a,b) => a.productStock - b.productStock);
    const now = new Date();
    const months = Array.from({length:6}, (_,i) => {
      const start = new Date(now.getFullYear(),now.getMonth()+i-5,1);
      const end = new Date(start.getFullYear(),start.getMonth()+1,1);
      const values = groups.map(items => items?.filter(item => {
        const date = new Date((item as {createdAt?:string}).createdAt || '');
        return date >= start && date < end;
      }).length ?? 0);
      return {label:start.toLocaleString('en',{month:'short'}),values:[values.reduce((a,b)=>a+b),...values]};
    });
    const peaks = this.labels.map((_,i)=>Math.max(1,...months.map(m=>m.values[i])));
    return {counts,total,low,months,peaks,partial:counts.includes(null),
      ring:total ? `conic-gradient(${this.colors[0]} ${first}%, ${this.colors[1]} 0 ${second}%, ${this.colors[2]} 0)` : '#ffffff20'};
  })); }
}
