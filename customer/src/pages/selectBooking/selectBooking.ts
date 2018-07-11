import { Component } from '@angular/core';
import { NavController,AlertController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { CategoryProvider } from "../../providers/category/category";
import { BookingOpeningPage } from "../bookingOpening/bookingOpening";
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
  bookings: Array<Bookings>;
  filteredBookings: Array<Bookings>;
  // list of restaurant
  stores: any;

  constructor(public nav: NavController, public bookingsProvider: BookingProvider,public alertController: AlertController) {
    // get list bookings from firebase
    // bookingsProvider.all().subscribe(bookings => this.bookings = bookings);
    let bookingsPromise =  this.getBookings();
    setTimeout(function(){
      console.log(this.bookings);
    }, 2000);

  }

  async getBookings() : Promise<void>{
    await this.bookingsProvider.all().subscribe(bookings => this.bookings = bookings);
  }

  filterDeteledBookings(){
    console.log(this.bookings);
    if (this.bookings != null){
      this.bookings.forEach(function(booking) {
        if (booking.bookingState != "eliminada"){
          this.filteredBookings.push(booking);
        }
      });
      console.log(this.filteredBookings);
    }
  }

  // opens the booking
  confirmBooking(store, booking) {
    this.nav.push(BookingOpeningPage, {store: store, booking: booking});
  }

  deleteBooking(booking) {
    let alert = this.alertController.create({
      title: 'Cancelar Reserva',
      subTitle: 'Estás seguro de cancelar ésta reserva?',
      message: 'Recuerda que algunos restaurantes podrían cobrar costos por cancelar reservas aceptadas',
      buttons: [
        {
          text: 'No',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Si',
          handler: data => {
            this.bookingsProvider.deleteBooking(booking.id);
          }
        }
      ]
    });
    alert.present();
  }


  goToMap(store) {
    this.nav.push(MapPage, {store: store});
  }

  cancelBooking(bookingId){
    console.log(this.bookings);
    let alert = this.alertController.create({
      title: 'Cancelar Reserva',
      subTitle: 'Estás seguro de cancelar ésta reserva?',
      message: 'Recuerda que algunos restaurantes podrían cobrar costos por cancelar reservas aceptadas',
      buttons: [
        {
          text: 'No',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Si',
          handler: data => {
            this.bookingsProvider.cancelBooking(bookingId);
          }
        }
      ]
    });
    alert.present();
  }
}
