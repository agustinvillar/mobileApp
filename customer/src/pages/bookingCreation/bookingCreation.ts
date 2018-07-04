import { Component } from '@angular/core';
import { NavController,NavParams,AlertController } from 'ionic-angular';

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

  tableNumber : any;
  customerNumber : any;
  // working days
  myDate: any;
  store: any;
  isOpen : boolean = true;
  selectedDate : any;
  selectedTime : any;
  selectedCustomers: any;
  bookingObservations: any;
  openedHours : number[];

  constructor(public nav: NavController,public navParams: NavParams, public alertCtrl: AlertController) {
    this.store = this.navParams.get('store');
    let now = moment();
    let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
    this.myDate = currentTime;
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
    //this.setOpenHours(19,23);
    this.selectedDate = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY");
  }

  checkBeforeSaveBooking(){
    console.log(this.selectedCustomers);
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
            this.nav.setRoot(BookingCreationLandingPage);
          }
        }
      ]
    });
    alert.present();
  }

  // dateSelection(){
  //   console.log("muestra picker");
  //   DatePicker.show({
  //     date: new Date(),
  //     mode: 'date',
  //     androidTheme: this.datePicker.ANDROID_THEMES.THEME_HOLO_DARK
  //   }).then(
  //     date => console.log('Got date: ', date),
  //     err => console.log('Error occurred while getting date: ', err)
  //   );
  // }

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
}
