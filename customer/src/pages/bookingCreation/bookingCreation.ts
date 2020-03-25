import { Component } from '@angular/core';
import { NavController, NavParams, AlertController, LoadingController, Events, Platform } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { BookingCreationLandingPage } from "../bookingCreationLanding/bookingCreationLanding";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import moment from 'moment';
import { CalendarModal, CalendarModalOptions, DayConfig, CalendarResult } from "ion2-calendar";
import { ModalController } from 'ionic-angular';
import Swal from 'sweetalert2'
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { HomePage } from '../home/home';
import { AngularFirestore } from 'angularfire2/firestore';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { UserProvider } from '../../providers/user/user';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import * as Enums from '../../providers/enums';
import { Subscription } from 'rxjs';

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
  displayedDate: any;
  selectedTime: any;
  selectedCustomers: any;
  bookingObservations: string = "";
  openedHours: number[];
  selectedHour: string;
  hourText: string = "Seleccione un día para ver horarios";
  selectedHourColor: string = '#ffffff';
  selectedHourText: string = '#ff8000';
  type: 'string'; // 'string' | 'js-date' | 'moment' | 'time' | 'object'
  date: string;
  openText: string;
  subscription:Subscription;

  constructor(public nav: NavController, public navParams: NavParams, public alertCtrl: AlertController,
    public bookingsProvider: BookingProvider, public loadingCtrl: LoadingController, public modalCtrl: ModalController,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider, private events: Events,
    public platform: Platform, private generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider, public userProvider: UserProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider) {

    this.store = this.navParams.get('store');
    this.subscription = this.storeProvider.storesSubject.subscribe(res=>{
      let restoExist = res.find(sto =>{
        return sto.id == this.store.id;
      })
      if(restoExist && !restoExist.isEditing){
        this.store = restoExist; 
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
  storeChecks() {
    this.checkIfItsEditing(this.store);
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      // let i = now.day();
      // let canIopen = false;
      // if(this.store.daysSchedule && this.store.daysSchedule[i-1]){
      //   canIopen = this.commonCodeProvider.checkIfDateIsWithinStoreTime(this.store.daysSchedule[i-1], now);
      // }
      let result = this.commonCodeProvider.storeIsOpen(this.store, time);
      this.isOpen = result.status!=false;
      this.openText = result.text;
    });
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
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
  ionViewWillLeave(){
    this.subscription.unsubscribe();
  }

  openCalendar() {
    let loading = this.loadingCtrl.create({
      content: 'Cargando...'
    });
    loading.present();

    this.calculateOpenDays(this.store).then(res => {
      this.platform.registerBackButtonAction(() => {
        myCalendar.dismiss();
      })
      moment.locale('es-ES',{
          monthsShort:'Ene_Feb_Mar_Abr_Mar_Jun_Jul_Ago_Set_Oct_Nov_Dic'.split('_')
      });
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
      loading.dismiss();

      myCalendar.onDidDismiss((date: CalendarResult, type: string) => {
        if (date) {
          this.selectedDate = date;
          this.displayedDate = moment(this.selectedDate.string).format("DD [de] MMM");
          this.getHoursFromDataBase();
        } else {
          this.selectedDate = null;
          this.displayedDate = "";
          this.bookingListFlag = false;
          this.hourText = "Seleccione un día para ver horarios";
        }

        this.platform.registerBackButtonAction(() => {
          this.nav.pop();
        })
      });
    }).catch(() => { loading.dismiss() });
  }

  calculateOpenDays(store: Store) {
    return new Promise<any>((resolve, reject) => {
      this.generalProvider.getServerTime().then(time => {
        let today = moment(time, 'YYYY-MM-DD HH:mm');
        let todayNum = today.date();
        let daysLength = today.daysInMonth();
        let currentYear = today.year();
        let currentMonth = today.month() + 1;
        let nextMonth = currentMonth + 1;
        this._daysConfig = [];
        if (todayNum <= daysLength) {
          this.generateDaysArrayForMonth(currentYear, currentMonth, daysLength, todayNum, store, time);
        }
        if (currentMonth == 12) {
          nextMonth = 1;
          currentYear++;
        }
        let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
        let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
        this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, 1, store, time);
        resolve();
      });
    });
  }

  generateDaysArrayForMonth(currentYear, currentMonth, monthLength, startDay, store, time) {
    let flag = true;
    if (!this.store.availability) {
      this._daysConfig.push({
        date: new Date(moment(time, 'YYYY-MM-DD HH:mm').format()),
        disable: true
      })
    }
    let closedDay = this.storeProvider.checkClosedDaysAndGeneratArray(store);
    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + ' 08:00', 'YYYY-MM-DD HH:mm');
      if (closedDay && closedDay.length > 0) {
        for (let day of closedDay) {
          if (moment(date).day() == day) {
            flag = false;
            this._daysConfig.push({
              date: date.toDate(),
              disable: true
            })
          }
        }
        if (flag) {
          this._daysConfig.push({
            date: date.toDate(),
            disable: false
          })
        }
        flag = true;
      } else {
        this._daysConfig.push({
          date: date.toDate(),
          disable: false
        })
      }
      if (store.customDates) {
        for (let day of store.customDates) {
          if (day.date == moment(date).format("YYYY-MM-DD")) {
            if (!day.state) {
              this._daysConfig = this._daysConfig.filter(d => {
                return moment(d.date).format('YYYY-MM-DD') != day.date;
              });
              this._daysConfig.push({
                date: date.toDate(),
                disable: false
              });
            } else {
              this._daysConfig = this._daysConfig.filter(d => {
                return moment(d.date).format('YYYY-MM-DD') != day.date;
              });
            }
          }
        }
      }
    }
  }

  getHoursFromDataBase() {
    this.bookingHours = [];
    let momentEnd;
    if (this.selectedDate == null) {
      this.bookingListFlag = false;
      this.hourText = "Seleccione un día para ver horarios";
    } else {
      this.storeProvider.getIntervalsOnce(this.store.id).then(intervals => {
        let intervalsArray: any = intervals;
        let day = moment(this.selectedDate).add(-1, "months").format('YYYY-MM-DD');
        let today = moment().format('YYYY-MM-DD');
        let thisHour = moment().add(this.settingsProvider.getConstantBookingTimeLimit(), "minutes").format('HH:mm');
        let evaluateTime;
        let dayOFweek = this.commonCodeProvider.getDayOfWeek(moment(this.selectedDate).add(-1, "months").day());
        let dayTomorrow = this.commonCodeProvider.getDayOfWeek(dayOFweek + 1);
        let interval = intervalsArray[dayOFweek];
        let interval2 = intervalsArray[dayTomorrow];
        if (interval2) {
          interval = this.storeProvider.checkIfIntrvalsContinueToNextDayAndConcatArray(interval.day, interval2.day);
        } else {
          interval = interval.day;
        }
        if (interval) {
          for (let int of interval) {
            if (day != today || int.hour >= thisHour) {
              momentEnd = moment(day + " " + int.hour, 'YYYY-MM-DD HH:mm').add(this.store.stay, 'minutes').format("HH:mm");
              if (this.storeProvider.getAvailableIntervals(interval, day, int.hour, momentEnd, this.store, this.customerNumber)) {
                this.bookingHours.push(int.hour);
              }
            }
          }
          this.bookingListFlag = true;
        }
        if (this.bookingHours.length == 0) {
          this.bookingListFlag = false;
          this.hourText = "Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado."
        }
      });
    }
 
    if (this.bookingHours.length == 0) {
      this.bookingListFlag = false;
      this.hourText = "Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado."
    }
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
    if(this.customerNumber > this.store.maxUsQty){
      this.platform.registerBackButtonAction(() => {
        alert.dismiss();
      });
      let alert = this.alertCtrl.create({
        title: 'Máximo de reservas alcanzado',
        message: 'Éste restaurante no acepta más reservas de momento.',
        buttons: ['OK']
      });
      alert.onDidDismiss(() =>{
        this.platform.registerBackButtonAction(() =>{
          this.nav.pop();
        });
      });
      return alert.present();
    }
    if (this.selectedDate == null) {
      this.platform.registerBackButtonAction(() => {
        alert.dismiss();
      })
      let alert = this.alertCtrl.create({
        title: 'Día',
        message: 'Elija un día por favor',
        buttons: ['OK']
      });
      alert.onDidDismiss(() => {
        this.platform.registerBackButtonAction(() => {
          this.nav.pop();
        })
      })
      return alert.present();
    }
    if(this.selectedHour == null){
      this.platform.registerBackButtonAction(() => {
        alert.dismiss();
      })
      let alert = this.alertCtrl.create({
        title: 'Hora',
        message: 'Elija un horario por favor',
        buttons: ['OK']
      });
      alert.onDidDismiss(() => {
        this.platform.registerBackButtonAction(() => {
          this.nav.pop();
        })
      })
      return alert.present();
    }
    this.platform.registerBackButtonAction(() => {
      Swal.close(() => {
        this.platform.registerBackButtonAction(() => {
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
      let date = moment(this.selectedDate.string + " " + this.selectedHour, 'YYYY-MM-DD HH:mm');
      this.createBooking(date, this.customerNumber, this.store);
    });
    let btn2 = document.getElementById("btnCreateBookingCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  createBooking(date, guestQuantity, store) {
    let loading = this.loadingCtrl.create({
      content: 'Creando reserva...'
    });
    loading.present();
    this.storeProvider.createBookingTransaction(date, guestQuantity, store).then(res => {
      this.generalProvider.getServerTime().then(t => {
        this.bookingsProvider.add(this.store, this.selectedDate, this.selectedHour, this.customerNumber,
          '', t).then((x) => {
            this.adminNotificationBadgesProvider.addNotificationBooking(store.id, Enums.bookingStatus.Aceptada)
            loading.dismiss();
            Swal({
              type: 'success',
              title: 'Tu reserva fue creada exitosamente.',
              showConfirmButton: false,
              timer: 1200
            });
            this.userProvider.addBooking();
            this.nav.push(BookingCreationLandingPage, { store: this.store, bookingRef: x.id });
          }, (x) => {
            loading.dismiss();
            Swal({
              type: 'error',
              title: 'Ocurrió un problema con tu reserva',
              showConfirmButton: false,
              timer: 1200
            });
          });
      });
    }, err => {
      loading.dismiss();
      Swal({
        type: 'error',
        title: 'La hora no esta disponible para esa cantidad de personas',
        showConfirmButton: false,
        timer: 1200
      });
    });
  }

  setOpenHours(open, close) {
    let auxArray = [];
    for (let i = open; i <= close; i++) {
      auxArray.push(Number(i));
    }
    this.openedHours = auxArray;
  }

  setDisplayedDate() {
    this.displayedDate = moment(this.selectedDate.string).format("DD [de] MMM");
    this.recalculateAvailableBookings();
  }

  selectHour(hour) {
    if (this.selectedHour == hour) {
      this.selectedHour = null;
    } else {
      this.selectedHour = hour;
    }
    let day = moment(moment(this.selectedDate).add(-1, "months").format('YYYY-MM-DD') + " " + hour, "YYYY-MM-DD HH:mm");
    // let result = this.bookingsProvider.findClosestTimeInArray(this.store.tables[0].bookingDates, day);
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
