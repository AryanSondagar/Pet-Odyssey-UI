import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButton } from '@angular/material/button';
import { By } from '@angular/platform-browser';
import 'src/test-setup';

import { SharedModule } from '../../shared.module';
import { OpenDialogComponent } from './open-dialog.component';

describe('OpenDialogComponent', () => {
  let component: OpenDialogComponent;
  let fixture: ComponentFixture<OpenDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
    });
    fixture = TestBed.createComponent(OpenDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders both logout actions with Material button directives', () => {
    const buttons = fixture.debugElement.queryAll(By.directive(MatButton));
    expect(buttons.map((button) => button.nativeElement.textContent.trim())).toEqual(['Cancel', 'Log out']);
  });
});
