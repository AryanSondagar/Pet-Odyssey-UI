import { MatSort, SortDirection } from '@angular/material/sort';

export function sortList(sort: MatSort, column: string, direction: SortDirection) {
  sort.active = column;
  sort.direction = column ? direction : '';
  sort.sortChange.emit({ active: column, direction: sort.direction });
}
