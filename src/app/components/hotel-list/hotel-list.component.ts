import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HotelService } from '../../services/hotel.service';
import { Hotel, SearchFilters } from '../../models/hotel.model';
import { HotelCarouselComponent } from '../hotel-carousel/hotel-carousel.component';
import { HotelCardsGridComponent } from '../hotel-cards-grid/hotel-cards-grid.component';

@Component({
  selector: 'app-hotel-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    HotelCarouselComponent,
    HotelCardsGridComponent,
  ],
  templateUrl: './hotel-list.component.html',
  styleUrl: './hotel-list.component.css',
})
export class HotelListComponent implements OnInit {
  hotels = signal<Hotel[]>([]);
  loading = signal(false);
  searchForm: FormGroup;
  searchPerformed = signal(false);

  discountedHotels = signal<Hotel[]>([]);
  popularHotels = signal<Hotel[]>([]);
  topRatedHotels = signal<Hotel[]>([]);

  cities = ['Київ', 'Львів', 'Одеса', 'Харків', 'Дніпро', 'Яремче'];
  ratings = [3, 4, 4.5, 5];

  constructor(private hotelService: HotelService, private fb: FormBuilder, private router: Router) {
    this.searchForm = this.fb.group({
      city: [''],
      minPrice: [''],
      maxPrice: [''],
      minRating: [''],
    });
  }

  ngOnInit() {
    this.loadAllHotels();
  }

  loadAllHotels() {
    this.loading.set(true);
    this.hotelService.getHotels().subscribe({
      next: (hotels) => {
        this.populateCarousels(hotels);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  populateCarousels(hotels: Hotel[]) {
    const discounted = hotels.sort((a, b) => a.pricePerNight - b.pricePerNight).slice(0, 5);
    this.discountedHotels.set(discounted);

    const popular = hotels.sort((a, b) => b.rating - a.rating).slice(0, 5);
    this.popularHotels.set(popular);

    const topRated = hotels.filter((h) => h.rating >= 4.5).slice(0, 5);
    this.topRatedHotels.set(topRated);
  }

  onSearch() {
    const filters: SearchFilters = {
      city: this.searchForm.value.city || undefined,
      minPrice: this.searchForm.value.minPrice || undefined,
      maxPrice: this.searchForm.value.maxPrice || undefined,
      minRating: this.searchForm.value.minRating || undefined,
    };

    this.searchPerformed.set(true);
    this.loading.set(true);

    this.hotelService.getHotels(filters).subscribe({
      next: (hotels) => {
        this.hotels.set(hotels);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  onReset() {
    this.searchForm.reset();
    this.searchPerformed.set(false);
    this.hotels.set([]);
    this.loadAllHotels();
  }
}
