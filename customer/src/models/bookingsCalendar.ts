import { BookingIntervals } from "./bookingIntervals";


export class BookingsCalendar {
 storeId?:string;
 guestQty?:number;
 day?:number;
 month?:number;
 intervals?: Array<BookingIntervals>;
}
