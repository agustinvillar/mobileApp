import { Component } from '@angular/core';
import { NavController, NavParams, AlertController, Events } from 'ionic-angular';
import moment from 'moment';
import { BookingProvider } from "../../providers/booking/booking";
import { TableProvider } from "../../providers/table/table";
import { TableOpening } from "../../models/tableOpening";
import { StoreProvider } from "../../providers/store/store";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import { TableOpeningLandingPage } from "../tableOpeningLanding/tableOpeningLanding";
import { GeneralProvider } from '../../providers/API/general/general';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-bookingOpening',
  templateUrl: 'bookingOpening.html'
})
export class BookingOpeningPage {
  userId: string;
  tableNumber: any;
  customerNumber: any;
  customberObservations: string = "";
  // working days
  myDate: any;
  store: any;
  booking: any;
  isOpen: boolean = true;
  bookingOnDate: boolean = true;

  constructor(public nav: NavController, public navParams: NavParams, public alertCtrl: AlertController,
    public bookingsProvider: BookingProvider, public tableProvider: TableProvider,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider,
    public events: Events, private generalProvider: GeneralProvider) {
    this.userId = tableProvider.getUserId();
    this.store = this.navParams.get('store');
    this.booking = this.navParams.get('booking');
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      this.isOpen = commonCodeProvider.storeIsOpen(this.store.open, this.store.closes, this.store,time);
      if (this.store.secondShift) {
        this.isOpen = this.isOpen || commonCodeProvider.storeIsOpen(this.store.secondOpen, this.store.secondCloses, this.store, time);
      }
      this.tableNumber = this.booking.table;
    });


    //this.store = storeProvider.getStoreInUse();
  }

  //se fija si la reserva se paso de hora, si es asi, la caduca
  checkForBookingCaduced() {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
      let currentTime = moment(currentTimeString, "HH:mm");
      let bookingHourAdded = moment(this.booking.bookingHour, 'HH:mm').add(15, 'minutes');
      if (!currentTime.isBefore(bookingHourAdded) || !this.bookingOnDay()) {
        //se paso la hora, enotnces caduca
        this.bookingsProvider.caduceBooking(this.booking.id);
      }
    });
  }

  // shows resto details
  openTable(store) {
    if (!this.tableNumber || !this.customerNumber) {
      let alert = this.alertCtrl.create({
        title: 'Atención',
        message: 'Ingresa su mesa y cantidad de personas',
        buttons: ['OK']
      });
      return alert.present();
    }
    this.generalProvider.getServerTime().then(time => {
      this.store = this.storeProvider.getStoreInUse();
      this.bookingsProvider.deleteBooking(this.booking.id);
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
      let tableOpening = new TableOpening();
      tableOpening.userId = this.userId;
      tableOpening.storeId = store.id;
      tableOpening.bookingId = this.booking.id;
      tableOpening.bookingObservations = this.booking.bookingObservations;
      tableOpening.tableNumber = this.tableNumber;
      tableOpening.guestQuantity = this.customerNumber;
      tableOpening.bookingObservations = this.customberObservations;
      tableOpening.closed = false;
      tableOpening.openedAt = createdAt;
      tableOpening.orders = [];
      this.tableProvider.setTableinUse(this.store, this.tableNumber);
      //  this.nav.setRoot(TableOpeningLandingPage, {store: store, table: this.tableNumber});
      this.tableProvider.registerTableOpening(this.store, tableOpening);
      //  .subscribe(tableOpening => this.nav.setRoot(TableOpeningLandingPage, {store: store, tableOpening: tableOpening}));
      this.nav.setRoot(TableOpeningLandingPage, { store: this.store, tableOpening: tableOpening });
    });
  }

  bookingOnHour() {
    return this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
      let currentTime = moment(currentTimeString, "HH:mm");
      let bookingHourAdded = moment(this.booking.bookingHour, 'HH:mm').add(30, 'minutes');
      let bookingHourSubstracted = moment(this.booking.bookingHour, 'HH:mm').subtract(15, 'minutes');
      return !bookingHourSubstracted.isBefore(currentTime) && currentTime.isBefore(bookingHourAdded);
    });
  }

  bookingOnDay() {
    return this.generalProvider.getServerTime().then(time => {
      moment(time, 'YYYY-MM-DD HH:mm');
      let now = moment(time, 'YYYY-MM-DD HH:mm').format("YYYY-MM-DD");
      return this.booking.bookingOnDay = (this.booking.bookingDate == now);
    });
  }
}
