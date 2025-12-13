import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/hotel-list/hotel-list.component').then(m => m.HotelListComponent)
  },
  {
    path: 'hotel/:id',
    loadComponent: () => import('./components/hotel-details/hotel-details.component').then(m => m.HotelDetailsComponent)
  },
  {
    path: 'booking/:hotelId/:roomId',
    loadComponent: () => import('./components/booking-form/booking-form.component').then(m => m.BookingFormComponent)
  },
  {
    path: 'bookings',
    loadComponent: () => import('./components/bookings-list/bookings-list.component').then(m => m.BookingsListComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
