import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { guides } from './features/editorial/guides';
import { authGuard } from '@core/guards/auth.guard';
import { PageNotFoundComponent } from '@shared/components/page-not-found/page-not-found.component';


const editorialRoutes: Routes = [
  { path: 'privacy', kind: 'privacy', title: 'Privacy Policy', description: 'How Pet Odyssey handles account information, browser storage, and optional ads.' },
  { path: 'terms', kind: 'terms', title: 'Terms and Conditions', description: 'Terms for using Pet Odyssey’s adoption, training, and shopping features.' },
  { path: 'cookie-settings', kind: 'cookies', title: 'Cookie Settings', description: 'Manage your advertising choice on Pet Odyssey.' },
  { path: 'blog', kind: 'blog', title: 'Pet Care Blog', description: 'Practical guides for preparing for adoption and caring for a new pet.' },
  ...guides.map(guide => ({ ...guide, path: 'blog/' + guide.slug, kind: 'guide' }))
].map(page => ({
  path: page.path,
  title: page.title + ' | Pet Odyssey',
  data: { page },
  loadComponent: () => import('./features/editorial/editorial.component').then(m => m.EditorialComponent)
}));

const routes: Routes = [
  ...editorialRoutes,
  {
    path: '',
    pathMatch: 'full',
    title: 'Pet Odyssey | Pet Adoption, Training and Supplies',
    loadChildren: () => import('@features/home/home.module').then(m => m.HomeModule)
  },
  {
    path: 'UserLogin',
    title: 'Account | Pet Odyssey',
    loadChildren: () => import('@features/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: 'training/:id',
    title: 'Pet Training | Pet Odyssey',
    loadChildren: () => import('@features/courses/courses.module').then(m => m.CoursesModule)
  },
  {
    path: 'product/:id',
    title: 'Pet Supplies | Pet Odyssey',
    loadChildren: () => import('@features/marketplace/marketplace.module').then(m => m.MarketplaceModule)
  },
  {
    path: 'pet-detail/:id',
    title: 'Pet Adoption | Pet Odyssey',
    loadChildren: () => import('@features/adoption/adoption.module').then(m => m.AdoptionModule)
  },
  {
    path: 'payment',
    title: 'Checkout | Pet Odyssey',
    loadChildren: () => import('@features/checkout/checkout.module').then(m => m.CheckoutModule),
    canActivate: [authGuard],
    data: { roles: ['user', 'User'] }
  },
  {
    path: 'admin',
    title: 'Administration | Pet Odyssey',
    loadChildren: () => import('@features/admin/admin.module').then(m => m.AdminModule)
  },
  {
    path: '**',
    title: 'Page Not Found | Pet Odyssey',
    component: PageNotFoundComponent 
  }
]
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
