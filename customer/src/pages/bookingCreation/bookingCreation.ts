import { Component } from '@angular/core';
import { NavController,NavParams,AlertController,LoadingController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { CategoriesPage } from "../categories/categories";
import { BookingCreationLandingPage } from "../bookingCreationLanding/bookingCreationLanding";
import moment from 'moment';
import { DatePicker } from '@ionic-native/date-picker';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-bookingCreation',
  templateUrl: 'bookingCreation.html'
})
export class BookingCreationPage {

  bookingHours: any;
  tableNumber : any;
  customerNumber : number = 2;
  bookingNumber: any;
  myDate: any;
  store: any;
  isOpen : boolean = true;
  selectedDate : any;
  displayedDate : any;
  selectedTime : any;
  selectedCustomers: any;
  bookingObservations: string = "";
  openedHours : number[];
  selectedHour : string = '21:45';

  constructor(public nav: NavController,public navParams: NavParams, public alertCtrl: AlertController,
      public bookingsProvider: BookingProvider,public loadingCtrl: LoadingController) {
    this.store = this.navParams.get('store');
    let now = moment();
    let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
    this.myDate = currentTime;
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
    // this.selectedDate = moment(now.format(), moment.ISO_8601).format("MM-DD-YYYY");
    this.selectedDate = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD");
    this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
    this.bookingHours = ['20:00', '20:15', '20:30', '20:45', '21:00', '21:45', '22:00', '22:15'];
    console.log(now);
    console.log(moment(now.format(), moment.ISO_8601));
    console.log(this.selectedDate);
  }

  decrement(){
    this.customerNumber--;
    this.recalculateAvailableBookings();
  }

  increment(){
    this.customerNumber++;
    this.recalculateAvailableBookings();
  }

  checkBeforeSaveBooking(){

    //control personas
    if (!this.selectedDate || !this.selectedTime || !this.selectedCustomers)
    {
      let alert = this.alertCtrl.create({
        title: 'Atención',
        message: 'Ingrese todos los datos',
        buttons: ['OK']
      });
      return alert.present();
    }
    //control horario
    if (!this.bookingHourisValid(this.store.open, this.store.closes, this.selectedTime))
    {
      let alert = this.alertCtrl.create({
        title: 'Horario',
        message: 'Ajuste el horario seleccionado con el horario del restaurante',
        buttons: ['OK']
      });
      return alert.present();
    }

    let alert = this.alertCtrl.create({
      title: 'Confirmar Reserva',
      subTitle: 'Seguro de crear la reserva?',
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Crear',
          handler: data => {
            //This part should create the booking, save it using the provider and the notificacion provider to notify
            this.bookingsProvider.add(this.store,this.selectedDate,this.selectedTime,this.selectedCustomers,
              this.bookingObservations);
            this.nav.setRoot(BookingCreationLandingPage);
          }
        }
      ]
    });
    alert.present();
  }

  setOpenHours(open,close)
  {
    let auxArray = [];
    for (let i= open; i<= close; i++)
    {
      auxArray.push(Number(i));
    }
    this.openedHours = auxArray;
    console.log(this.openedHours);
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

  setDisplayedDate(){
    this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
    this.recalculateAvailableBookings();
  }

  bookingHourisValid(open, close, selected)
  {
    let beginningTime = moment(open,"HH:mm");
    let endTime = moment(close,"HH:mm");
    let currentTime = moment(selected,"HH:mm");

    let splittedCurrentTime = selected.split(':')[0];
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

  selectHour(hour){
    this.selectedHour = hour;
  }

  recalculateAvailableBookings(){
    let loading = this.loadingCtrl.create({
      content: 'Cargando Horarios...'
    });
    loading.present();


    loading.dismiss();
  }
}
