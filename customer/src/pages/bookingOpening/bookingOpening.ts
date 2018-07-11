import { Component } from '@angular/core';
import { NavController,NavParams,AlertController } from 'ionic-angular';
import moment from 'moment';
import { CategoriesPage } from "../categories/categories";
import { BookingProvider } from "../../providers/booking/booking";
import { TableProvider } from "../../providers/table/table";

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
  tableNumber : any;
  customerNumber : any;
  customberObservations: string = "";
  // working days
  myDate: any;
  store: any;
  booking: any;
  isOpen : boolean = true;
  bookingOnDate : boolean = false;

  constructor(public nav: NavController,public navParams: NavParams, public alertCtrl: AlertController,
      public bookingsProvider: BookingProvider,public tableProvider: TableProvider) {
    this.store = this.navParams.get('store');
    this.booking = this.navParams.get('booking');
    let now = moment();
    let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
    this.myDate = currentTime;
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
    if (this.bookingOnHour() == false || this.bookingOnDay() == false)
    {
      this.bookingOnDate = false;
      let alert = this.alertCtrl.create({
        title: 'Atención',
        message: 'No estas en hora para abrir la reserva',
        buttons: ['OK']
      });
       alert.present();
       this.checkForBookingCaduced();
    }
    else{
      this.bookingOnDate = true;
    }
  }

  //se fija si la reserva se paso de hora, si es asi, la caduca
  checkForBookingCaduced(){
  let now = moment();
  let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
  let currentTime = moment(currentTimeString,"HH:mm");
  let bookingHourAdded = moment(this.booking.bookingHour, 'HH:mm').add(15, 'minutes');

  if (!currentTime.isBefore(bookingHourAdded) || !this.bookingOnDay()){
    //se paso la hora, enotnces caduca
    this.bookingsProvider.caduceBooking(this.booking.id);
  }
}

  // shows resto details
  openTable(store) {
  //controlar bookingOnHour() == false
    if (!this.tableNumber || !this.customerNumber) {
      let alert = this.alertCtrl.create({
        title: 'Atención',
        message: 'Ingresa su mesa y cantidad de personas',
        buttons: ['OK']
      });
      return alert.present();
    }
    this.tableProvider.registerTableOpening(store.id, this.booking.id, this.tableNumber, this.customerNumber,
      this.customberObservations);
    this.bookingsProvider.deleteBooking(this.booking.id);
    this.nav.setRoot(CategoriesPage, {store: store});

  }

  bookingOnHour(){
    let now = moment();
    let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
    let currentTime = moment(currentTimeString,"HH:mm");
    let bookingHourAdded = moment(this.booking.bookingHour, 'HH:mm').add(15, 'minutes');
    let bookingHourSubstracted = moment(this.booking.bookingHour, 'HH:mm').subtract(15, 'minutes');
    return (bookingHourSubstracted.isBefore(currentTime) && currentTime.isBefore(bookingHourAdded));
  }

  bookingOnDay(){
    let now = moment().format("YYYY-MM-DD");
    return(this.booking.bookingDate == now);
  }


  storeIsOpen(open, close) {
    let now = moment();
    let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
    let beginningTime = moment(open,"HH:mm");
    let endTime = moment(close,"HH:mm");
    let currentTime = moment(currentTimeString,"HH:mm");

    let splittedCurrentTime = currentTimeString.split(':')[0];
    let splitedEndTime = close.split(':')[0];

    if (Number(splitedEndTime) < 6 ){
      if (Number(splittedCurrentTime)>6)
      {
        return (beginningTime.isBefore(currentTime));
      }
      else
      {
        return currentTime.isBefore(endTime);
      }
    }
    else
    {
      return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
    }
  }
}
