import { Component } from '@angular/core';
import { NavController,AlertController } from 'ionic-angular';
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

  constructor(public nav: NavController, public bookingsProvider: BookingProvider,public alertController: AlertController) {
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

  cancelBookingOpening(bookingId)
  {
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
