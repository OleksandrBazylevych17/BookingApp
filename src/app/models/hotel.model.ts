export interface Hotel {
  id: number;
  name: string;
  description: string;
  detailedDescription?: string;
  address: string;
  city: string;
  country: string;
  rating: number;
  pricePerNight: number;
  imageUrl: string;
  amenities: string[];
  rooms: Room[];
  latitude?: number;
  longitude?: number;
  checkInTime?: string;
  checkOutTime?: string;
  policies?: HotelPolicy[];
}

export interface Room {
  id: number;
  hotelId: number;
  type: string;
  capacity: number;
  pricePerNight: number;
  available: boolean;
  amenities: string[];
  description?: string;
  imageUrl?: string;
  size?: number;
}

export interface Review {
  id: number;
  hotelId: number;
  guestName: string;
  guestAvatar?: string;
  rating: number;
  comment: string;
  date: Date;
  helpful: number;
  verified: boolean;
}

export interface HotelPolicy {
  title: string;
  description: string;
  icon?: string;
}

export interface Booking {
  id?: number;
  hotelId: number;
  roomId: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface SearchFilters {
  city?: string;
  checkInDate?: Date;
  checkOutDate?: Date;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
}
