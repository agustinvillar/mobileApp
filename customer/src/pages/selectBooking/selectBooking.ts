import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { CategoryProvider } from "../../providers/category/category";
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { MapPage } from '../map/map';
import { Bookings } from "../../models/bookings";


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-selectBooking',
  templateUrl: 'selectBooking.html'
})
export class SelectBookingPage {
  public bookings: Array<Bookings>;

  // list of restaurant
  stores: any;

  constructor(public nav: NavController, public bookingsProvider: BookingProvider) {
    // get list bookings from firebase
    bookingsProvider.all().subscribe(bookings => this.bookings = bookings);
  }

  // opens the booking
  confirmBookingOpening(store) {
    this.nav.push(TableOpeningPage, {store: store});
  }

  goToMap(store) {
    this.nav.push(MapPage, {store: store});
  }

  cancelBookingOpening(store)
  {
    
  }

}
