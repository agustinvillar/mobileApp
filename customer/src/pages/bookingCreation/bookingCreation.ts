import { Component } from '@angular/core';
import { NavController, NavParams, AlertController, LoadingController, Events, Platform } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { BookingCreationLandingPage } from "../bookingCreationLanding/bookingCreationLanding";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import moment from 'moment';
import { CalendarModal, CalendarModalOptions, DayConfig, CalendarResult } from "ion2-calendar";
import { ModalController } from 'ionic-angular';
import Swal from 'sweetalert2'
import { BookingsCalendar } from '../../models/bookingsCalendar';
import { Store } from '../../models/store';
declare let swal: any;
import * as firebase from 'firebase';
import { StoreProvider } from '../../providers/store/store';
import { HomePage } from '../home/home';
import { AngularFirestore } from 'angularfire2/firestore';
import { ClosedDay } from '../../models/closedDay';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { UserProvider } from '../../providers/user/user';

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
  tableNumber: any;
  customerNumber: number = 2;
  bookingNumber: any;
  bookingListFlag: boolean;
  myDate: any;
  nextMonth: string;
  store: any;
  isOpen: boolean = true;
  selectedDate: any;
  _daysConfig: DayConfig[];
  selectedCalendarRef: BookingsCalendar;
  displayedDate: any;
  selectedTime: any;
  selectedCustomers: any;
  bookingObservations: string = "";
  openedHours: number[];
  selectedHour: string = '22:00';
  hourText: string = "Seleccione un día para ver horarios";
  selectedHourColor: string = '#ffffff';
  selectedHourText: string = '#ff8000';
  type: 'string'; // 'string' | 'js-date' | 'moment' | 'time' | 'object'
  date: string;
  openText: string;
  testingEnvironment:boolean;

  constructor(public afs: AngularFirestore, public nav: NavController, public navParams: NavParams, public alertCtrl: AlertController,
    public bookingsProvider: BookingProvider, public loadingCtrl: LoadingController, public modalCtrl: ModalController,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider, private events: Events,
    public platform: Platform, private generalProvider: GeneralProvider, 
    public settingsProvider:SettingsProvider, public userProvider:UserProvider) {

    this.store = this.navParams.get('store');
    console.log("the store is", this.store);
    this.events.subscribe("restoUpdate", (res) => {
      console.log("the store is", res);
      if (res.id == this.store) {
        this.store = res;
        this.storeChecks();
      }
    });
    // this.selectedDate = moment(now.format(), moment.ISO_8601).format("MM-DD-YYYY");
    this.displayedDate = "";
    this.selectedDate = null;
    this.bookingListFlag = false;
    /*     this.selectedDate = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD");
        this.displayedDate = moment(this.selectedDate).format("DD [de] MMM"); */
    this.bookingHours = ['20:00', '20:15', '20:30', '20:45', '21:00', '21:45', '22:00', '22:15'];
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();

    let _daysConfig: DayConfig[] = [];
    this.generalProvider.getServerTime().then(time => {
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let currentYear = today.year();
      let currentMonth = today.month() + 1;
      let nextMonth = currentMonth + 1;
      let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1);
      this.nextMonth = (firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1)).format("YYYY-MM-DD");
      this.storeChecks();
    });
  }

  ionViewWillLeave() {
    this.events.unsubscribe("restoUpdate");
  }

  storeChecks() {
    this.checkIfItsEditing(this.store);
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      let canIopen = this.commonCodeProvider.checkifCurrentTimeIsBeforeRestaurantMarginTime(this.store, time);
      this.isOpen = this.storeIsOpen(this.store.open, this.store.closes, time) && canIopen;
      if (this.store.secondShift) {
        this.isOpen = (this.isOpen || this.storeIsOpen(this.store.secondOpen, this.store.secondCloses, time)) && canIopen;
      }
    });
  }

  storeIsOpen(open, close, time) {
    if (this.store.open24Hours) {
      this.isOpen = true;
      this.openText = "24 horas";
    } else {
      if (this.store.secondShift) {
        this.openText = this.store.open + "h a " + this.store.closes + "h y de " + this.store.secondOpen + "h a " + this.store.secondCloses + "h";
      } else {
        this.openText = this.store.open + "h a " + this.store.closes + "h";
      }
    }
    return this.commonCodeProvider.storeIsOpen(open, close, this.store,time);
  }
  checkIfItsEditing(store) {
    if (store.isEditing || (this.testingEnvironment && !store.testingResto) || (!this.testingEnvironment && store.testingResto)  || !store.inProduction || store.isBlocked) {
      Swal({
        type: 'error',
        title: 'El restaurante esta en mantenimiento lo sentimos',
        showConfirmButton: true,
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Ok',
      });
      this.nav.push(HomePage);
    }
  }

  openCalendar() {
    this.calculateOpenDays(this.store);
    this.platform.registerBackButtonAction(() =>{
      myCalendar.dismiss();
    })
    const options: CalendarModalOptions = {
      monthFormat: 'MMM YYYY',
      weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
      weekStart: 1,
      to: new Date(this.nextMonth),
      defaultDate: null,
      daysConfig: this._daysConfig,
      title: "Elige el día",
      closeIcon: true,
      doneLabel: "Reservar"
    };
    let myCalendar = this.modalCtrl.create(CalendarModal, {
      options: options
    });
    myCalendar.present();

    myCalendar.onDidDismiss((date: CalendarResult, type: string) => {
      if (date) {
        this.selectedDate = date;
        let removeMonth = moment(this.selectedDate).subtract(1, 'months');
        this.displayedDate = moment(removeMonth).format("DD [de] MMM");
        this.getHoursFromDataBase();

      } else {
        this.selectedDate = null;
        this.displayedDate = "";
        this.bookingListFlag = false;
        this.hourText = "Seleccione un día para ver horarios";
      }

      this.platform.registerBackButtonAction(() =>{
        this.nav.pop(); 
      })
    });
  }

  calculateOpenDays(store: Store) {
    this.generalProvider.getServerTime().then(time => {
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let todayNum = today.date();
      let daysLength = today.daysInMonth();
      if (!store.softIntegration) {
        todayNum++;
      }
      let currentYear = today.year();
      let currentMonth = today.month() + 1;
      let nextMonth = currentMonth + 1;
      this._daysConfig = [];

      let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
      let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
      if (todayNum <= daysLength) {
        this.generateDaysArrayForMonth(currentYear, currentMonth, daysLength, store.closedDays, todayNum);
      }
      if (currentMonth == 12) {
        nextMonth = 1;
        currentYear++;
      }
      this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, store.closedDays, 1);
    });
  }

  generateDaysArrayForMonth(currentYear, currentMonth, monthLength, closedDays: Array<ClosedDay>, startDay) {
    let flag = true;

    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + '08:00', 'YYYY-MM-DD HH:mm').toDate();
      if (closedDays && closedDays.length > 0) {
        for (let day of closedDays) {
          if (moment(date).format("YYYY-MM-DD") == moment(day.day).format("YYYY-MM-DD")) {
            flag = false;
            this._daysConfig.push({
              date: date,
              disable: true
            })
          }
        }
        if (flag) {
          this._daysConfig.push({
            date: date,
            disable: false
          })
        }
        flag = true;
      } else {
        this._daysConfig.push({
          date: date,
          disable: false
        })
      }
    }
    if (!this.store.availability) {
      this.generalProvider.getServerTime().then(time => {
        this._daysConfig.push({
          date: new Date(moment(time, 'YYYY-MM-DD HH:mm').format()),
          disable: true
        })
      });
    }
  }

  getHoursFromDataBase() {
    this.generalProvider.getServerTime().then(time => {
      let date = moment(this.selectedDate);
      let day = date.date();
      let month = date.month();
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let now = moment(today, "HH:mm");
      let closeHour;
      if (this.store.open24Hours) {
        closeHour = false;
      } else {
        if (this.store.secondShift) {
          closeHour = moment(this.store.secondCloses);
        } else {
          closeHour = moment(this.store.closes);
        }
      }
      let todayDay = today.date();
      let todayMonth = today.month() + 1;
      let flag = todayDay == day && todayMonth == month;

      this.bookingsProvider.getBookingCalendarForDay(this.store.id, day, month, this.customerNumber).then(r => {
        let res: any = r;
        this.selectedCalendarRef = res[0];
        this.bookingHours = [];

        if (res && res.length > 0) {
          this.bookingListFlag = true;

          for (let i = 0; i < this.selectedCalendarRef.intervals.length; i++) {
            if (this.selectedCalendarRef.intervals[i].qty > 0) {
              if (flag) {
                let hour = moment(this.selectedCalendarRef.intervals[i].time, "HH:mm");
                if (hour.diff(now, "minutes") > 60 && (!closeHour || (closeHour.diff(hour, "minutes") < this.store.stay && closeHour.diff(hour, "minutes") < this.store.openTableMargin))) {
                  this.bookingHours.push({
                    index: i,
                    hour: this.selectedCalendarRef.intervals[i].time
                  });
                }
              } else {
                this.bookingHours.push({
                  index: i,
                  hour: this.selectedCalendarRef.intervals[i].time
                });
              }
            }
          }
          this.bookingsProvider.getBookingCalendarById(this.selectedCalendarRef.id).take(1).subscribe(cal => {
            this.bookingsProvider.getNextDayCalendar(cal, time).then(cal2 => {
              this.bookingHours = this.bookingHours.filter(e => {
                return this.bookingsProvider.getIfTimeFits(this.store, e.hour, res[0], cal2[0], false, true);
              });
              if (this.bookingHours.length == 0) {
                this.bookingListFlag = false;
                this.hourText = "Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado."
              }
            });
          });
        } else {
          if (this.selectedDate == null) {
            this.bookingListFlag = false;
            this.hourText = "Seleccione un día para ver horarios";
          } else {
            this.bookingListFlag = false;
            this.hourText = "Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado.";
          }
        }
      });
    });


  }

  decrement() {
    if (this.customerNumber > 1) {
      this.customerNumber--;
      this.recalculateAvailableBookings();
    }
  }

  increment() {
    this.customerNumber++;
    this.recalculateAvailableBookings();
  }

  checkBeforeSaveBooking() {
    if (this.selectedDate == null) {
      this.platform.registerBackButtonAction(() =>{
        alert.dismiss();
      })
      let alert = this.alertCtrl.create({
        title: 'Día',
        message: 'Elija un día por favor',
        buttons: ['OK']
      });
      alert.onDidDismiss(() =>{
        this.platform.registerBackButtonAction(() =>{
          this.nav.pop();
        })
      })
      return alert.present();
    }
    this.platform.registerBackButtonAction(() =>{
      Swal.close(() =>{
        this.platform.registerBackButtonAction(() =>{
          this.nav.pop();
        })
      });
    });
    Swal({
      title: 'Confirmar Reserva?',
      //  html: "",
      html: "<div style = 'display: block;padding-left: 5.5em;'> <p ><div  class='pull-left'><img src='assets/icon/icons8-restaurant-table-50.png'></div>" +
        "<div class='pull-rigth'>" +
        "<img src='assets/icon/icons8-schedule-50.png'></div></p>" +
        "<p><div  class='pull-left'>" + this.customerNumber + " Personas</div>" +
        "<div  class='pull-rigth'>" + this.displayedDate + ", " + this.selectedHour + " hrs</div></p></div>" +
        '<br><br><div class="swalButtonContainer"><button id="btnCreateBookingCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnCreateBookingOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Crear Reserva' + '</button><br></div>',

      //text: 'Mesa Para '+ this.customerNumber +' personas, '+ this.displayedDate +', '+ this.selectedHour + 'hrs.',
      type: 'question',
      showCancelButton: false,
      showConfirmButton: false,
    });

    let btn = document.getElementById("btnCreateBookingOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      this.createBookingTransaction(this.store, this.selectedHour);
    });
    let btn2 = document.getElementById("btnCreateBookingCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  setOpenHours(open, close) {
    let auxArray = [];
    for (let i = open; i <= close; i++) {
      auxArray.push(Number(i));
    }
    this.openedHours = auxArray;
  }

  createBookingTransaction(store: Store, time) {
    // running the transaction
    let loading = this.loadingCtrl.create({
      content: 'Creando reserva...'
    });
    loading.present();
    this.generalProvider.getServerTime().then(t => {
    this.bookingsProvider.getBookingCalendarById(this.selectedCalendarRef.id).take(1).subscribe(cal => {
      this.bookingsProvider.getNextDayCalendar(cal,time).then(cal2 => {
        if (this.bookingsProvider.getIfTimeFits(this.store, time, cal, cal2[0], false, true)) {
          if (this.bookingsProvider.getTimeFitsSplit()) {
            this.bookingsProvider.bookingTransactionSingle(this.store, time, this.selectedCalendarRef.id, cal, cal2[0], false, true).then(res => {
              let miss = this.bookingsProvider.getMissing();
              this.bookingsProvider.bookingTransactionSingle(this.store, time, cal2[0].id, cal, cal2[0], miss, true).then(res => {
                this.bookingsProvider.add(this.store, this.selectedDate, this.selectedHour, this.customerNumber,
                  '', t).then((x) => {
                    loading.dismiss();
                    Swal({
                      type: 'success',
                      title: 'Tu reserva fue creada exitosamente.',
                      showConfirmButton: false,
                      timer: 1200
                    });
                    this.userProvider.addBooking();
                    this.nav.push(BookingCreationLandingPage, { store: this.store, bookingRef: x });
                  }, err => {
                    //HACER ROLLBACK
                    loading.dismiss();
                    this.bookingsProvider.bookingTransactionSingle(this.store, time, this.selectedCalendarRef.id, cal, cal2[0], false, false);
                    if (err == "reservado") {
                      Swal({
                        type: 'error',
                        title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
                        showConfirmButton: false,
                        timer: 1200
                      });
                    }
                    console.error(err)
                  });
              },
                err => {
                  //HACER ROLLBACK
                  loading.dismiss();
                  this.bookingsProvider.bookingTransactionSingle(this.store, time, this.selectedCalendarRef.id, cal, cal2[0], false, false);
                  if (err == "reservado") {
                    Swal({
                      type: 'error',
                      title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
                      showConfirmButton: false,
                      timer: 1200
                    });
                  }
                  console.error(err)
                });
            },
              err => {
                loading.dismiss();
                if (err == "reservado") {
                  Swal({
                    type: 'error',
                    title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
                    showConfirmButton: false,
                    timer: 1200
                  });
                }
                console.error(err)
              }
            );
          } else {
            this.bookingsProvider.bookingTransactionSingle(this.store, time, this.selectedCalendarRef.id, cal, cal2[0], false, true).then(res => {
              this.bookingsProvider.add(this.store, this.selectedDate, this.selectedHour, this.customerNumber,
                '', t).then((x) => {
                  loading.dismiss();
                  Swal({
                    type: 'success',
                    title: 'Tu reserva fue creada exitosamente.',
                    showConfirmButton: false,
                    timer: 1200
                  });
                  this.userProvider.addBooking();
                  this.nav.push(BookingCreationLandingPage, { store: this.store, bookingRef: x });
                }, (x) => {
                  loading.dismiss();
                  Swal({
                    type: 'error',
                    title: 'Ocurrió un problema con tu reserva',
                    showConfirmButton: false,
                    timer: 1200
                  });
                });
            },
              err => {
                loading.dismiss();
                if (err == "reservado") {
                  Swal({
                    type: 'error',
                    title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
                    showConfirmButton: false,
                    timer: 1200
                  });
                }
                console.error(err)
              }
            );
          }
        } else {
          loading.dismiss();
          Swal({
            type: 'error',
            title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
            showConfirmButton: false,
            timer: 1200
          });
        }
      });
    });
  });
  }

  setDisplayedDate() {
    this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
    this.recalculateAvailableBookings();
  }

  selectHour(hour) {
    if (this.selectedHour == hour) {
      this.selectedHour = null;
    } else {
      this.selectedHour = hour;
    }

  }

  recalculateAvailableBookings() {
    let loading = this.loadingCtrl.create({
      content: 'Cargando Horarios...'
    });
    this.getHoursFromDataBase();
    loading.present();


    loading.dismiss();
  }

}
