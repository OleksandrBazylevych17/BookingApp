import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { HotelService } from '../../services/hotel.service';
import { Hotel, Room, Review } from '../../models/hotel.model';

@Component({
  selector: 'app-hotel-details',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatTabsModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './hotel-details.component.html',
  styleUrl: './hotel-details.component.css',
})
export class HotelDetailsComponent implements OnInit {
  hotel = signal<Hotel | undefined>(undefined);
  loading = signal(false);
  selectedRoom = signal<Room | null>(null);
  reviews = signal<Review[]>([]);
  loadingReviews = signal(false);
  activeTabIndex = signal(0);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private hotelService: HotelService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    const hotelId = Number(this.route.snapshot.paramMap.get('id'));
    if (hotelId) {
      this.loadHotel(hotelId);
      this.loadReviews(hotelId);
    }
  }

  loadHotel(id: number) {
    this.loading.set(true);
    this.hotelService.getHotelById(id).subscribe({
      next: (hotel) => {
        this.hotel.set(hotel);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/']);
      },
    });
  }

  loadReviews(hotelId: number) {
    this.loadingReviews.set(true);
    this.hotelService.getHotelReviews(hotelId).subscribe({
      next: (reviews) => {
        this.reviews.set(reviews);
        this.loadingReviews.set(false);
      },
      error: () => {
        this.loadingReviews.set(false);
      },
    });
  }

  selectRoom(room: Room) {
    this.selectedRoom.set(room);
  }

  goToRoomsTab() {
    this.activeTabIndex.set(1);

    const tabsElement = document.querySelector('.details-tabs');
    if (tabsElement) {
      tabsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  bookRoom(room: Room) {
    const hotel = this.hotel();
    if (hotel) {
      this.router.navigate(['/booking', hotel.id, room.id]);
    }
  }

  getStars(rating: number): string[] {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars: string[] = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push('star');
    }
    if (hasHalfStar) {
      stars.push('star_half');
    }
    while (stars.length < 5) {
      stars.push('star_border');
    }

    return stars;
  }

  getAverageRating(): number {
    const reviewsList = this.reviews();
    if (reviewsList.length === 0) return 0;

    const sum = reviewsList.reduce((acc, review) => acc + review.rating, 0);
    return Math.round((sum / reviewsList.length) * 10) / 10;
  }

  getRatingDistribution(): { stars: number; count: number; percentage: number }[] {
    const reviewsList = this.reviews();
    const distribution = [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: reviewsList.filter((r) => Math.floor(r.rating) === stars).length,
      percentage: 0,
    }));

    const total = reviewsList.length;
    distribution.forEach((d) => {
      d.percentage = total > 0 ? Math.round((d.count / total) * 100) : 0;
    });

    return distribution;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    const reviewDate = new Date(date);
    const diffInMs = now.getTime() - reviewDate.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Сьогодні';
    if (diffInDays === 1) return 'Вчора';
    if (diffInDays < 7) return `${diffInDays} днів тому`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} тижнів тому`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} місяців тому`;
    return `${Math.floor(diffInDays / 365)} років тому`;
  }

  goBack() {
    this.router.navigate(['/']);
  }

  getMapUrl(): SafeResourceUrl {
    const hotel = this.hotel();
    if (!hotel) {
      return this.sanitizer.bypassSecurityTrustResourceUrl('');
    }

    let query: string;
    if (hotel.latitude && hotel.longitude) {
      query = `${hotel.latitude},${hotel.longitude}`;
    } else {
      query = encodeURIComponent(`${hotel.address}, ${hotel.city}, ${hotel.country}`);
    }

    const mapUrl = `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(mapUrl);
  }
}
