import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserloginComponent } from './login/userlogin.component';
import { PasswordResetComponent } from './password-reset/password-reset.component';

const routes: Routes = [
  { path: 'forgot-password', component: PasswordResetComponent, title: 'Forgot password | Pet Odyssey' },
  { path: 'reset-password', component: PasswordResetComponent, data: { reset: true }, title: 'Reset password | Pet Odyssey' },
  { path: '', pathMatch: 'full', component: UserloginComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AuthRoutingModule {}
