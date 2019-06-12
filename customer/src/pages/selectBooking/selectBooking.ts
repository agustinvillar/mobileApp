import { Component } from '@angular/core';
import { NavController,AlertController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { CategoryProvider } from "../../providers/category/category";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
import { BookingOpeningPage } from "../bookingOpening/bookingOpening";
import { MapPage } from "../map/map";
import { AboutPage } from "../about/about";
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { TableOpening } from "../../models/tableOpening";
import { Bookings } from "../../models/bookings";
import { UserProvider } from "../../providers/user/user";
import { CategoriesPage } from '../categories/categories';
import { parse } from 'querystring';
import { BookingCreationLandingPage } from '../bookingCreationLanding/bookingCreationLanding';
import { Title } from '@angular/platform-browser';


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
  user: any;
  tablesOpened: Array<TableOpening>;

  constructor(public nav: NavController, public bookingsProvider: BookingProvider,public alertController: AlertController,
    public userProvider: UserProvider, public tableProdiver: TableProvider, public storeProvider: StoreProvider) {
      this.user = userProvider.getCurrentUser();
      if (this.user.hasTableOpened){
        tableProdiver.allTheOpenings().subscribe(snapshot => {
          this.tablesOpened = snapshot;
          let openedTable = this.tablesOpened.find(e => e.closed === false);
          if (openedTable != undefined && openedTable != null){
            this.storeProvider.getStore(openedTable.storeId);
            console.log("mesa abierta ,",openedTable);
            this.nav.setRoot(TableOpeningLandingPage, {tableOpening: openedTable});
          }

          });
      }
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

  seeDetails(store) {
    this.nav.push(AboutPage, {store: store});
  }

  // opens the booking
  confirmBooking(store, booking) {
  console.log("seteo store usado ",store);
    this.storeProvider.getStore(store.id);
    console.log("mando store usado ",store);
    this.nav.push(BookingOpeningPage, {store: store, booking: booking});
  }

  deleteBooking(booking) {
    if(booking.bookingState != 'cancelada'){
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
  else{
    this.bookingsProvider.deleteBooking(booking.id);
  }
}
  goToMap(store) {
    this.nav.push(MapPage, {bookingStore: store});
  }

  async addOrder(bookingId : string, store: any){
    //Pasar del store guardado en bookings al Store guardado en stores. (El otro no guarda las categories)
    var storeId = store.id;
    store = await this.storeProvider.getStoreAsync(storeId);
    store = await store.data();
    this.nav.push(CategoriesPage, {store: store, isBooking: true, isTakeAway: true, bookingRef: bookingId });
  }
}
