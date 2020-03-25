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
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { UserProvider } from '../../providers/user/user';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import * as Enums from '../../providers/enums';
import { Subscription } from 'rxjs';
import { HoursModalPage } from '../hoursModal/hoursModal';
import { SwalProvider } from '../../providers/swal/swal';


@Component({
  selector: 'page-bookingCreation',
  templateUrl: 'bookingCreation.html'
})

export class BookingCreationPage {
  bookingHours: Array<string>;
  myDate: any;
  nextMonth: string;
  store: any;
  isOpen: boolean = true;
  selectedDate: any;
  _daysConfig: DayConfig[];
  displayedDate: any;
  openedHours: number[];
  selectedHour: string;
  date: string;
  openText: string;
  subscription: Subscription;

  customerNumber: number = 2;
  MAX_CUSTOMERS: number = 10;
  availableCustomers: Object[] = [];

  constructor(public nav: NavController, public navParams: NavParams, public alertCtrl: AlertController,
    public bookingsProvider: BookingProvider, public loadingCtrl: LoadingController, public modalCtrl: ModalController,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider,
    public platform: Platform, private generalProvider: GeneralProvider, private swalProvider: SwalProvider,
    public settingsProvider: SettingsProvider, public userProvider: UserProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider) {

    this.store = this.navParams.get('store');
    this.subscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.store.id;
      })
      if (restoExist && !restoExist.isEditing) {
        this.store = restoExist;
        this.storeChecks();
      }
    });
    // this.selectedDate = moment(now.format(), moment.ISO_8601).format("MM-DD-YYYY");
    this.displayedDate = "";
    this.selectedDate = null;
    this.initAvailableCustomers();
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
  initAvailableCustomers() {
    let customers = [];
    for (let i = 1; i <= this.MAX_CUSTOMERS; i++) {
      customers.push({ text: i.toString(), value: i.toString() })
    }
    this.availableCustomers.push({ name: 'customers', options: customers });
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
      this.isOpen = result.status != false;
      this.openText = result.text;
    });
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showInfo('El restaurante está en mantenimiento', 'error');
      this.nav.push(HomePage);
    }
  }
  ionViewWillLeave() {
    if (this.subscription) { this.subscription.unsubscribe(); }
  }

  showHours() {
    if (!this.displayedDate) {
      return this.swalProvider.showInfo("Seleccione un día para ver horarios", 'info');
    }
    if (this.bookingHours.length < 1) {
      return this.swalProvider.showInfo(
        'Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado.',
        'error'
      );
    }

    const hoursModal = this.modalCtrl.create(
      HoursModalPage,
      {
        hours: this.bookingHours,
        selectedHour: this.selectedHour
      }
    );
    hoursModal.present();

    hoursModal.onDidDismiss((selectedHour: string) => {
      this.selectedHour = selectedHour;
    });
  }

  openCalendar() {
    let loading = this.loadingCtrl.create({
      content: 'Cargando...'
    });
    loading.present();

    this.selectedHour = '';
    this.calculateOpenDays(this.store).then(res => {
      this.platform.registerBackButtonAction(() => {
        myCalendar.dismiss();
      })
      moment.locale('es-ES', {
        monthsShort: 'Ene_Feb_Mar_Abr_Mar_Jun_Jul_Ago_Set_Oct_Nov_Dic'.split('_')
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
    if (this.selectedDate) {
      this.storeProvider.getIntervalsOnce(this.store.id).then(intervals => {
        let intervalsArray: any = intervals;
        let day = moment(this.selectedDate).add(-1, "months").format('YYYY-MM-DD');
        let today = moment().format('YYYY-MM-DD');
        let thisHour = moment().add(this.settingsProvider.getConstantBookingTimeLimit(), "minutes").format('HH:mm');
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
        }
        if (this.bookingHours.length == 0) {
          return this.swalProvider.showInfo(
            'Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado.',
            'error'
          );
        }
      });
    }
    if (this.bookingHours.length == 0) {
      return this.swalProvider.showInfo(
        'Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado.',
        'error'
      );
    }
  }

  checkBeforeSaveBooking() {
    if (this.customerNumber > this.store.maxUsQty) {
      this.platform.registerBackButtonAction(() => {
        alert.dismiss();
      });
      let alert = this.alertCtrl.create({
        title: 'Máximo de reservas alcanzado',
        message: 'Éste restaurante no acepta más reservas de momento.',
        buttons: ['OK']
      });
      alert.onDidDismiss(() => {
        this.platform.registerBackButtonAction(() => {
          this.nav.pop();
        });
      });
      return alert.present();
    }
    if (this.selectedDate == null) {
      return this.swalProvider.showInfo('Elija un día por favor', 'error');
    }
    if (this.selectedHour == null || this.selectedHour == '') {
      return this.swalProvider.showInfo('Elija un horario por favor', 'error');
    }
    this.platform.registerBackButtonAction(() => {
      Swal.close(() => {
        this.platform.registerBackButtonAction(() => {
          this.nav.pop();
        })
      });
    });
    this.swalProvider.showBookingConfirm(this.displayedDate, this.selectedHour, this.customerNumber);

    let btn = document.getElementById("btnCreateBookingOk");
    btn.addEventListener("click", () => {
      Swal.close();
      let date = moment(this.selectedDate.string + " " + this.selectedHour, 'YYYY-MM-DD HH:mm');
      this.createBooking(date, this.customerNumber, this.store);
    });
    let btn2 = document.getElementById("btnCreateBookingCancel");
    btn2.addEventListener("click", () => {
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
            this.userProvider.addBooking();
            this.nav.push(BookingCreationLandingPage, { store: this.store, bookingRef: x.id });
          }, (x) => {
            loading.dismiss();
            this.swalProvider.showInfo('Ocurrió un problema con tu reserva', 'error');
          });
      });
    }, err => {
      loading.dismiss();
      this.swalProvider.showInfo('La hora no está disponible para esa cantidad de personas', 'error');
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

  recalculateAvailableBookings() {
    let loading = this.loadingCtrl.create({
      content: 'Cargando Horarios...'
    });
    this.selectedHour = '';
    this.getHoursFromDataBase();
    loading.present();
    loading.dismiss();
  }

}
