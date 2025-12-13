import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Hotel } from '../../models/hotel.model';

@Component({
  selector: 'app-hotel-carousel',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './hotel-carousel.component.html',
  styleUrl: './hotel-carousel.component.css',
})
export class HotelCarouselComponent {
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() hotels: Hotel[] = [];
  @Input() icon: string = 'star';
  @Input() badgeType: 'discount' | 'popular' | 'toprated' = 'toprated';
  @Input() carouselId: string = 'carousel';

  constructor(private router: Router) {}

  scrollCarousel(direction: 'left' | 'right') {
    const carousel = document.getElementById(this.carouselId);
    if (carousel) {
      const scrollAmount = 320;
      carousel.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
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

  getDiscountPercentage(hotel: Hotel): number {
    if (hotel.pricePerNight < 500) return 25;
    if (hotel.pricePerNight < 1000) return 15;
    return 10;
  }

  viewHotelDetails(hotelId: number) {
    this.router.navigate(['/hotel', hotelId]);
  }
}
