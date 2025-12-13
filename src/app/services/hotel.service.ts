import { Injectable, signal } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Hotel, Room, Booking, SearchFilters, Review } from '../models/hotel.model';

@Injectable({
  providedIn: 'root',
})
export class HotelService {
  private readonly BOOKINGS_STORAGE_KEY = 'hotel_bookings';
  private hotels = signal<Hotel[]>(this.getMockHotels());
  private bookings = signal<Booking[]>(this.loadBookingsFromStorage());
  private reviews = signal<Review[]>(this.getMockReviews());

  getHotels(filters?: SearchFilters): Observable<Hotel[]> {
    let filteredHotels = this.hotels();

    if (filters) {
      filteredHotels = filteredHotels.filter((hotel) => {
        if (filters.city && !hotel.city.toLowerCase().includes(filters.city.toLowerCase())) {
          return false;
        }
        if (filters.minPrice && hotel.pricePerNight < filters.minPrice) {
          return false;
        }
        if (filters.maxPrice && hotel.pricePerNight > filters.maxPrice) {
          return false;
        }
        if (filters.minRating && hotel.rating < filters.minRating) {
          return false;
        }
        return true;
      });
    }

    return of(filteredHotels).pipe(delay(500));
  }

  getHotelById(id: number): Observable<Hotel | undefined> {
    const hotel = this.hotels().find((h) => h.id === id);
    return of(hotel).pipe(delay(300));
  }

  getHotelReviews(hotelId: number): Observable<Review[]> {
    const hotelReviews = this.reviews().filter((r) => r.hotelId === hotelId);
    return of(hotelReviews).pipe(delay(500));
  }

  createBooking(booking: Booking): Observable<Booking> {
    const currentBookings = this.bookings();
    const newBooking = {
      ...booking,
      id: currentBookings.length + 1,
      status: 'confirmed' as const,
    };

    this.bookings.update((bookings) => {
      const updatedBookings = [...bookings, newBooking];
      this.saveBookingsToStorage(updatedBookings);
      return updatedBookings;
    });

    return of(newBooking).pipe(delay(500));
  }

  getBookings(): Observable<Booking[]> {
    const bookings = this.bookings();
    return of(bookings);
  }

  cancelBooking(bookingId: number): Observable<boolean> {
    this.bookings.update((bookings) => {
      const updatedBookings = bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
      );
      this.saveBookingsToStorage(updatedBookings);
      return updatedBookings;
    });
    return of(true).pipe(delay(300));
  }

  private loadBookingsFromStorage(): Booking[] {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }

    try {
      const stored = localStorage.getItem(this.BOOKINGS_STORAGE_KEY);
      if (stored) {
        const bookings = JSON.parse(stored);
        const parsedBookings = bookings.map((b: any) => ({
          ...b,
          checkInDate: new Date(b.checkInDate),
          checkOutDate: new Date(b.checkOutDate),
        }));
        return parsedBookings;
      }
    } catch (error) {
      console.error('Error loading bookings from localStorage:', error);
    }
    return [];
  }

  private saveBookingsToStorage(bookings: Booking[]): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    try {
      const jsonData = JSON.stringify(bookings);
      localStorage.setItem(this.BOOKINGS_STORAGE_KEY, jsonData);
    } catch (error) {
      console.error('Error saving bookings to localStorage:', error);
    }
  }

  private getMockHotels(): Hotel[] {
    return [
      {
        id: 1,
        name: 'Grand Hotel Kyiv',
        description: 'Розкішний готель в центрі Києва з видом на Дніпро',
        detailedDescription: `Grand Hotel Kyiv - це п'ятизірковий готель преміум-класу, розташований у самому серці столиці України. 

Готель пропонує неперевершений рівень комфорту та обслуговування для найвимогливіших гостей. Всі номери оформлені в сучасному стилі з елементами класичної розкоші та оснащені найновішими технологіями.

З вікон готелю відкриваються захоплюючі види на Дніпро та історичний центр Києва. На території готелю працює спа-центр світового рівня, критий басейн з підігрівом та фітнес-центр з новітнім обладнанням.

Ресторан готелю пропонує вишукані страви української та європейської кухні, приготовані шеф-кухарем з багаторічним досвідом роботи в найкращих ресторанах Європи.`,
        address: 'вул. Хрещатик, 1',
        city: 'Київ',
        country: 'Україна',
        rating: 4.8,
        pricePerNight: 2500,
        imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
        amenities: [
          'Wi-Fi',
          'Басейн',
          'Спа',
          'Ресторан',
          'Парковка',
          'Фітнес-центр',
          'Консьєрж',
          'Обслуговування номерів 24/7',
        ],
        checkInTime: 'з 14:00',
        checkOutTime: 'до 12:00',
        latitude: 50.4501,
        longitude: 30.5234,
        policies: [
          {
            title: 'Скасування бронювання',
            description: 'Безкоштовне скасування за 48 годин до заїзду',
            icon: 'cancel',
          },
          {
            title: 'Домашні тварини',
            description: 'Дозволяється проживання з домашніми тваринами (за додаткову плату)',
            icon: 'pets',
          },
          {
            title: 'Паління',
            description: 'Готель повністю для некурців. Є спеціальна зона для паління',
            icon: 'smoke_free',
          },
        ],
        rooms: [
          {
            id: 101,
            hotelId: 1,
            type: 'Стандартний',
            capacity: 2,
            pricePerNight: 2500,
            available: true,
            amenities: ['Wi-Fi', 'Кондиціонер', 'Міні-бар', 'Сейф', 'Smart TV'],
            description: 'Затишний номер площею 25 м² з сучасним дизайном та видом на місто',
            imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
            size: 25,
          },
          {
            id: 102,
            hotelId: 1,
            type: 'Люкс',
            capacity: 4,
            pricePerNight: 4500,
            available: true,
            amenities: [
              'Wi-Fi',
              'Кондиціонер',
              'Міні-бар',
              'Джакузі',
              'Балкон',
              'Сейф',
              'Smart TV',
              'Вітальня',
            ],
            description:
              'Розкішний номер з окремою вітальнею, спальнею та панорамним видом на Дніпро',
            imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
            size: 55,
          },
        ],
      },
      {
        id: 2,
        name: 'Lviv Palace Hotel',
        description: 'Елегантний готель у старому місті Львова',
        detailedDescription: `Lviv Palace Hotel розташований у самому серці історичного центру Львова, у відреставрованій будівлі XIX століття.

Готель поєднує в собі атмосферу старовинного Львова та сучасний комфорт. Кожен номер унікальний та оформлений з урахуванням історичного контексту будівлі.

Ресторан готелю славиться автентичною галицькою кухнею та найбільшою колекцією львівського пива у місті. З вікон номерів відкриваються чудові види на площу Ринок та ратушу.

Ідеальне місце для тих, хто хоче відчути дух старого Львова та насолодитися його архітектурою.`,
        address: 'пл. Ринок, 5',
        city: 'Львів',
        country: 'Україна',
        rating: 4.6,
        pricePerNight: 2000,
        imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
        amenities: ['Wi-Fi', 'Ресторан', 'Бар', 'Екскурсії', 'Трансфер', 'Прокат велосипедів'],
        checkInTime: 'з 15:00',
        checkOutTime: 'до 11:00',
        latitude: 49.8419,
        longitude: 24.0315,
        policies: [
          {
            title: 'Скасування',
            description: 'Безкоштовне скасування за 24 години',
            icon: 'event_busy',
          },
          {
            title: 'Сніданок',
            description: 'Континентальний сніданок включено у вартість',
            icon: 'breakfast_dining',
          },
        ],
        rooms: [
          {
            id: 201,
            hotelId: 2,
            type: 'Стандартний',
            capacity: 2,
            pricePerNight: 2000,
            available: true,
            amenities: ['Wi-Fi', 'Кондиціонер', 'Телевізор'],
            description: 'Класичний номер з автентичним дизайном',
            imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
            size: 22,
          },
          {
            id: 202,
            hotelId: 2,
            type: 'Делюкс',
            capacity: 3,
            pricePerNight: 3200,
            available: true,
            amenities: ['Wi-Fi', 'Кондиціонер', 'Міні-бар', 'Вид на площу', 'Сейф'],
            description: 'Просторий номер з видом на площу Ринок',
            imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
            size: 32,
          },
        ],
      },
      {
        id: 3,
        name: 'Odessa Beach Resort',
        description: 'Готель на березі Чорного моря з приватним пляжем',
        detailedDescription: `Odessa Beach Resort - це ваш ідеальний відпочинок біля моря. Готель розташований безпосередньо на березі Чорного моря з власним обладнаним пляжем.

Всі номери мають балкони з видом на море або на внутрішній двір з тропічним садом. На території готелю працює кілька ресторанів, що пропонують як українську, так і середземноморську кухню.

Для активного відпочинку доступні водні види спорту, тенісні корти, волейбольні майданчики. Спа-центр пропонує широкий спектр масажів та косметичних процедур.

Ідеальне місце для сімейного відпочинку або романтичної подорожі.`,
        address: 'Приморський бульвар, 15',
        city: 'Одеса',
        country: 'Україна',
        rating: 4.7,
        pricePerNight: 3000,
        imageUrl: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
        amenities: [
          'Wi-Fi',
          'Басейн',
          'Пляж',
          'Ресторан',
          'Бар',
          'Спа',
          'Водні види спорту',
          'Дитячий клуб',
        ],
        checkInTime: 'з 14:00',
        checkOutTime: 'до 12:00',
        latitude: 46.4825,
        longitude: 30.7233,
        policies: [
          {
            title: 'Пляж',
            description: 'Приватний пляж з безкоштовними лежаками для гостей',
            icon: 'beach_access',
          },
          {
            title: 'Діти',
            description: 'Діти до 5 років проживають безкоштовно',
            icon: 'child_care',
          },
        ],
        rooms: [
          {
            id: 301,
            hotelId: 3,
            type: 'Стандартний з видом на море',
            capacity: 2,
            pricePerNight: 3000,
            available: true,
            amenities: ['Wi-Fi', 'Кондиціонер', 'Балкон', 'Міні-бар', 'Сейф'],
            description: 'Романтичний номер з панорамним видом на море',
            imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
            size: 28,
          },
          {
            id: 302,
            hotelId: 3,
            type: 'Сімейний номер',
            capacity: 4,
            pricePerNight: 5000,
            available: true,
            amenities: ['Wi-Fi', 'Кондиціонер', 'Міні-бар', 'Балкон', 'Кухня', '2 спальні'],
            description: 'Просторий номер з двома спальнями для сімейного відпочинку',
            imageUrl: 'https://images.unsplash.com/photo-1609949279531-cf48d64bed89?w=800',
            size: 65,
          },
        ],
      },
      {
        id: 4,
        name: 'Carpathian Mountain Lodge',
        description: 'Затишний гірський готель в Карпатах',
        detailedDescription: `Carpathian Mountain Lodge - ваша гірська казка в серці Карпат. Готель розташований у мальовничому місці в оточенні хвойних лісів та гірських вершин.

Тут ви знайдете справжній спокій та єднання з природою. Номери оформлені в традиційному гуцульському стилі з використанням натурального дерева та автентичного текстилю.

Ресторан готелю пропонує страви традиційної карпатської кухні, приготовані за старовинними рецептами. Взимку поруч працюють гірськолижні траси, влітку - мальовничі маршрути для піших прогулянок.

Ідеальне місце для активного відпочинку в будь-яку пору року.`,
        address: 'вул. Гірська, 20',
        city: 'Яремче',
        country: 'Україна',
        rating: 4.5,
        pricePerNight: 1800,
        imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
        amenities: [
          'Wi-Fi',
          'Ресторан',
          'Сауна',
          'Прокат обладнання',
          'Камін',
          'Мангал',
          'Паркінг',
        ],
        checkInTime: 'з 14:00',
        checkOutTime: 'до 12:00',
        latitude: 48.451,
        longitude: 24.5565,
        policies: [
          {
            title: 'Гірськолижне обладнання',
            description: 'Безкоштовне зберігання та сушіння обладнання',
            icon: 'downhill_skiing',
          },
          {
            title: 'Екскурсії',
            description: 'Організація гірських походів та екскурсій',
            icon: 'hiking',
          },
        ],
        rooms: [
          {
            id: 401,
            hotelId: 4,
            type: 'Стандартний',
            capacity: 2,
            pricePerNight: 1800,
            available: true,
            amenities: ['Wi-Fi', 'Опалення', 'Балкон'],
            description: 'Затишний номер з видом на гори',
            imageUrl: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?w=800',
            size: 20,
          },
          {
            id: 402,
            hotelId: 4,
            type: 'Котедж',
            capacity: 6,
            pricePerNight: 4000,
            available: true,
            amenities: ['Wi-Fi', 'Опалення', 'Кухня', 'Тераса', 'Камін', 'Барбекю', '3 спальні'],
            description: 'Окремий котедж з каміном та панорамним видом',
            imageUrl: 'https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=800',
            size: 80,
          },
        ],
      },
      {
        id: 5,
        name: 'Kharkiv Business Hotel',
        description: 'Сучасний бізнес-готель в центрі Харкова',
        detailedDescription: `Kharkiv Business Hotel - ідеальний вибір для ділових подорожей. Готель розташований у діловому центрі міста з зручним доступом до основних офісних будівель та бізнес-центрів.

Всі номери обладнані швидкісним інтернетом, зручними робочими зонами та сучасною технікою. На території готелю працюють конференц-зали різної місткості з професійним обладнанням для проведення ділових зустрічей та презентацій.

Ресторан готелю пропонує бізнес-ланчі та можливість організації фуршетів. Фітнес-центр працює цілодобово для зручності гостей.

Професійний персонал завжди готовий допомогти з організацією ділових заходів та трансферів.`,
        address: 'пр. Науки, 10',
        city: 'Харків',
        country: 'Україна',
        rating: 4.4,
        pricePerNight: 1500,
        imageUrl: 'https://images.unsplash.com/photo-1549294413-26f195200c16?w=800',
        amenities: [
          'Wi-Fi',
          'Конференц-зал',
          'Фітнес-центр',
          'Ресторан',
          'Парковка',
          'Бізнес-центр',
          'Пральня',
        ],
        checkInTime: 'з 14:00',
        checkOutTime: 'до 12:00',
        latitude: 49.9935,
        longitude: 36.2304,
        policies: [
          {
            title: 'Ранній заїзд',
            description: 'Можливість раннього заїзду за наявності вільних номерів',
            icon: 'access_time',
          },
          {
            title: 'Конференції',
            description: 'Знижки на оренду конференц-залів для гостей готелю',
            icon: 'business_center',
          },
        ],
        rooms: [
          {
            id: 501,
            hotelId: 5,
            type: 'Бізнес-стандарт',
            capacity: 2,
            pricePerNight: 1500,
            available: true,
            amenities: ['Wi-Fi', 'Кондиціонер', 'Робочий стіл', 'Сейф', 'Smart TV'],
            description: 'Функціональний номер для ділових поїздок',
            imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
            size: 24,
          },
          {
            id: 502,
            hotelId: 5,
            type: 'Бізнес-люкс',
            capacity: 2,
            pricePerNight: 2500,
            available: true,
            amenities: [
              'Wi-Fi',
              'Кондиціонер',
              'Робочий стіл',
              'Вітальня',
              'Міні-бар',
              'Сейф',
              'Smart TV',
            ],
            description: 'Престижний номер з окремою вітальнею',
            imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800',
            size: 42,
          },
        ],
      },
      {
        id: 6,
        name: 'Dnipro Riverside Hotel',
        description: 'Готель на березі Дніпра з панорамними видами',
        detailedDescription: `Dnipro Riverside Hotel пропонує незабутній відпочинок на березі найбільшої річки України. З вікон готелю відкриваються захоплюючі панорамні види на Дніпро.

Готель ідеально підходить як для ділових поїздок, так і для сімейного відпочинку. На території є ресторан з терасою на березі річки, де можна насолодитися вечерею під зірками.

Влітку гості можуть скористатися послугами прокату водного транспорту, взимку - оглянути річку з теплої тераси. Поруч розташовані головні визначні пам'ятки міста.

Затишна атмосфера та професійне обслуговування зроблять ваш відпочинок незабутнім.`,
        address: 'набережна Перемоги, 25',
        city: 'Дніпро',
        country: 'Україна',
        rating: 4.3,
        pricePerNight: 1700,
        imageUrl: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800',
        amenities: ['Wi-Fi', 'Ресторан', 'Тераса', 'Парковка', 'Прокат велосипедів'],
        checkInTime: 'з 14:00',
        checkOutTime: 'до 11:00',
        latitude: 48.4647,
        longitude: 35.0462,
        policies: [
          {
            title: 'Вид на річку',
            description: 'Номери з видом на Дніпро за додаткову плату',
            icon: 'waves',
          },
          {
            title: 'Тераса',
            description: 'Безкоштовний доступ до тераси-ресторану',
            icon: 'deck',
          },
        ],
        rooms: [
          {
            id: 601,
            hotelId: 6,
            type: 'Стандартний',
            capacity: 2,
            pricePerNight: 1700,
            available: true,
            amenities: ['Wi-Fi', 'Кондиціонер', 'Телевізор'],
            description: 'Комфортний номер із сучасним дизайном',
            imageUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800',
            size: 23,
          },
          {
            id: 602,
            hotelId: 6,
            type: 'Панорамний',
            capacity: 3,
            pricePerNight: 2800,
            available: true,
            amenities: ['Wi-Fi', 'Кондиціонер', 'Балкон', 'Міні-бар', 'Панорамні вікна'],
            description: 'Номер з великими панорамними вікнами та видом на Дніпро',
            imageUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800',
            size: 35,
          },
        ],
      },
    ];
  }

  private getMockReviews(): Review[] {
    const reviewTemplates = [
      { name: 'Олена Коваленко', avatar: 'https://i.pravatar.cc/150?img=1' },
      { name: 'Андрій Петренко', avatar: 'https://i.pravatar.cc/150?img=33' },
      { name: 'Марія Шевченко', avatar: 'https://i.pravatar.cc/150?img=5' },
      { name: 'Ігор Мельник', avatar: 'https://i.pravatar.cc/150?img=12' },
      { name: 'Катерина Бондаренко', avatar: 'https://i.pravatar.cc/150?img=9' },
      { name: 'Дмитро Ковальчук', avatar: 'https://i.pravatar.cc/150?img=15' },
      { name: 'Юлія Савченко', avatar: 'https://i.pravatar.cc/150?img=20' },
      { name: 'Олександр Іваненко', avatar: 'https://i.pravatar.cc/150?img=11' },
    ];

    const comments = [
      "Чудовий готель! Персонал дуже привітний, номери чисті та затишні. Обов'язково повернемось!",
      'Гарне розташування в центрі міста. Зручні ліжка, хороше Wi-Fi.',
      'Неймовірний вид з вікна! Номер просторий, все дуже чисто. Рекомендую!',
      'Співвідношення ціна-якість відмінне. Сніданок різноманітний.',
      'Ідеальне місце для сімейного відпочинку! Діти в захваті.',
      'Сучасний готель з гарним дизайном. Все працює як годинник.',
      'Дуже затишна атмосфера. Відчували себе як вдома.',
      'Відмінне обслуговування! Персонал завжди готовий допомогти.',
    ];

    const reviews: Review[] = [];
    let reviewId = 1;

    for (let hotelId = 1; hotelId <= 6; hotelId++) {
      const reviewCount = 4 + Math.floor(Math.random() * 4);

      for (let i = 0; i < reviewCount; i++) {
        const template = reviewTemplates[i % reviewTemplates.length];
        const daysAgo = Math.floor(Math.random() * 60);

        reviews.push({
          id: reviewId++,
          hotelId: hotelId,
          guestName: template.name,
          guestAvatar: template.avatar,
          rating: Math.round((3.5 + Math.random() * 1.5) * 2) / 2,
          comment: comments[i % comments.length],
          date: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
          helpful: Math.floor(Math.random() * 25),
          verified: Math.random() > 0.3,
        });
      }
    }

    return reviews;
  }
}
