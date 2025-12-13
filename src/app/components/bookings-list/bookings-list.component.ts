import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { HotelService } from '../../services/hotel.service';
import { Booking, Hotel } from '../../models/hotel.model';

@Component({
  selector: 'app-bookings-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
  ],
  templateUrl: './bookings-list.component.html',
  styleUrl: './bookings-list.component.css',
})
export class BookingsListComponent implements OnInit {
  bookings = signal<Booking[]>([]);
  hotels = signal<Map<number, Hotel>>(new Map());
  loading = signal(false);

  constructor(
    private hotelService: HotelService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem('hotel_bookings');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
        } catch (e) {
          console.error('Failed to parse localStorage:', e);
        }
      }
    }
  }

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    this.loading.set(true);
    this.hotelService.getBookings().subscribe({
      next: (bookings) => {
        this.bookings.set(bookings);
        this.loadHotelsForBookings(bookings);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading bookings:', err);
        this.loading.set(false);
        this.snackBar.open('Помилка завантаження бронювань', 'Закрити', {
          duration: 3000,
        });
      },
    });
  }

  loadHotelsForBookings(bookings: Booking[]) {
    const hotelIds = [...new Set(bookings.map((b) => b.hotelId))];

    hotelIds.forEach((hotelId) => {
      this.hotelService.getHotelById(hotelId).subscribe({
        next: (hotel) => {
          if (hotel) {
            this.hotels.update((hotels) => {
              const newMap = new Map(hotels);
              newMap.set(hotelId, hotel);
              return newMap;
            });
          }
        },
      });
    });
  }

  getHotelName(hotelId: number): string {
    return this.hotels().get(hotelId)?.name || 'Завантаження...';
  }

  getRoomType(booking: Booking): string {
    const hotel = this.hotels().get(booking.hotelId);
    const room = hotel?.rooms.find((r) => r.id === booking.roomId);
    return room?.type || 'Завантаження...';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('uk-UA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  getNights(booking: Booking): number {
    const checkIn = new Date(booking.checkInDate);
    const checkOut = new Date(booking.checkOutDate);
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'confirmed':
        return 'primary';
      case 'pending':
        return 'accent';
      case 'cancelled':
        return 'warn';
      default:
        return '';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'confirmed':
        return 'Підтверджено';
      case 'pending':
        return 'Очікується';
      case 'cancelled':
        return 'Скасовано';
      default:
        return status;
    }
  }

  viewHotel(hotelId: number) {
    this.router.navigate(['/hotel', hotelId]);
  }

  cancelBooking(booking: Booking) {
    if (booking.status === 'cancelled') {
      this.snackBar.open('Це бронювання вже скасовано', 'Закрити', {
        duration: 3000,
      });
      return;
    }

    const checkIn = new Date(booking.checkInDate);
    const now = new Date();
    const hoursUntilCheckIn = (checkIn.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilCheckIn < 24) {
      this.snackBar.open(
        'Неможливо скасувати бронювання менш ніж за 24 години до заїзду',
        'Закрити',
        {
          duration: 4000,
        }
      );
      return;
    }

    if (
      confirm(
        `Ви впевнені, що хочете скасувати бронювання в ${this.getHotelName(booking.hotelId)}?`
      )
    ) {
      this.hotelService.cancelBooking(booking.id!).subscribe({
        next: () => {
          this.snackBar.open('Бронювання успішно скасовано', 'Закрити', {
            duration: 3000,
          });
          this.loadBookings();
        },
        error: () => {
          this.snackBar.open('Помилка скасування бронювання', 'Закрити', {
            duration: 3000,
          });
        },
      });
    }
  }

  goBack() {
    this.router.navigate(['/']);
  }
}
