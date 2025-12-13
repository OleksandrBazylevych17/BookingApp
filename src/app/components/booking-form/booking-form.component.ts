import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HotelService } from '../../services/hotel.service';
import { Hotel, Room, Booking } from '../../models/hotel.model';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.css',
})
export class BookingFormComponent implements OnInit {
  bookingForm: FormGroup;
  hotel = signal<Hotel | undefined>(undefined);
  room = signal<Room | undefined>(undefined);
  loading = signal(false);
  submitting = signal(false);
  minDate = new Date();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private hotelService: HotelService,
    private snackBar: MatSnackBar
  ) {
    this.bookingForm = this.fb.group({
      guestName: ['', [Validators.required, Validators.minLength(2)]],
      guestEmail: ['', [Validators.required, Validators.email]],
      guestPhone: [
        '',
        [
          Validators.required,
          Validators.pattern(/^(\+?\d{1,4}[-.\s]?)?(\(?\d{1,}\)?[-.\s]?){1,}\d{1,7}$/),
        ],
      ],
      checkInDate: ['', Validators.required],
      checkOutDate: ['', Validators.required],
      numberOfGuests: [1, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit() {
    const hotelId = Number(this.route.snapshot.paramMap.get('hotelId'));
    const roomId = Number(this.route.snapshot.paramMap.get('roomId'));

    if (hotelId && roomId) {
      this.loadHotelAndRoom(hotelId, roomId);
    } else {
      this.router.navigate(['/']);
    }
  }

  loadHotelAndRoom(hotelId: number, roomId: number) {
    this.loading.set(true);
    this.hotelService.getHotelById(hotelId).subscribe({
      next: (hotel) => {
        if (hotel) {
          this.hotel.set(hotel);
          const room = hotel.rooms.find((r) => r.id === roomId);
          if (room) {
            this.room.set(room);
            this.bookingForm.patchValue({
              numberOfGuests: 1,
            });
            this.bookingForm
              .get('numberOfGuests')
              ?.setValidators([
                Validators.required,
                Validators.min(1),
                Validators.max(room.capacity),
              ]);
          } else {
            this.router.navigate(['/hotel', hotelId]);
          }
        } else {
          this.router.navigate(['/']);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/']);
      },
    });
  }

  calculateTotalPrice(): number {
    const checkIn = this.bookingForm.get('checkInDate')?.value;
    const checkOut = this.bookingForm.get('checkOutDate')?.value;
    const room = this.room();

    if (checkIn && checkOut && room) {
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      return nights > 0 ? nights * room.pricePerNight : 0;
    }

    return 0;
  }

  getNights(): number {
    const checkIn = this.bookingForm.get('checkInDate')?.value;
    const checkOut = this.bookingForm.get('checkOutDate')?.value;

    if (checkIn && checkOut) {
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      return nights > 0 ? nights : 0;
    }

    return 0;
  }

  onSubmit() {
    if (this.bookingForm.valid && this.hotel() && this.room()) {
      this.submitting.set(true);

      const booking: Booking = {
        hotelId: this.hotel()!.id,
        roomId: this.room()!.id,
        guestName: this.bookingForm.value.guestName,
        guestEmail: this.bookingForm.value.guestEmail,
        guestPhone: this.bookingForm.value.guestPhone,
        checkInDate: this.bookingForm.value.checkInDate,
        checkOutDate: this.bookingForm.value.checkOutDate,
        numberOfGuests: this.bookingForm.value.numberOfGuests,
        totalPrice: this.calculateTotalPrice(),
        status: 'pending',
      };

      this.hotelService.createBooking(booking).subscribe({
        next: (result) => {
          this.submitting.set(false);
          this.snackBar.open('Бронювання успішно створено!', 'Закрити', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
          setTimeout(() => {
            this.router.navigate(['/bookings']);
          }, 500);
        },
        error: () => {
          this.submitting.set(false);
          this.snackBar.open('Помилка при створенні бронювання', 'Закрити', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        },
      });
    }
  }

  goBack() {
    if (this.hotel()) {
      this.router.navigate(['/hotel', this.hotel()!.id]);
    } else {
      this.router.navigate(['/']);
    }
  }
}
