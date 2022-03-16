import { Component } from '@angular/core';
import { NavController, NavParams, Platform, Modal } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { BookingCreationLandingPage } from "../bookingCreationLanding/bookingCreationLanding";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import moment from 'moment';
import { DayConfig } from "ion2-calendar";
import { ModalController } from 'ionic-angular';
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
import { LoadingProvider } from '../../providers/loading/loading';
import { BOOKING_MINUTES, INTERVAL_MINUTES } from '../../providers/constants';
import { User } from '../../models/user';
import { LandingPage } from '../landing/landing';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { ERROR_BOOKING, ERROR_CHOOSE_DAY, ERROR_CHOOSE_HOUR, ERROR_NO_MORE_BOOKINGS, ERROR_QUANTITY_BOOKING, ERROR_SELECT_DAY, ERROR_SELECT_HOUR, ERROR_SHEDULES } from '../../providers/errors';
import { ModalSelectDatePage } from '../modal-select-date/modal-select-date';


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
  bookingObservations: string = "";
  currentUser: User;
  customerNumber: number = 2;
  MAX_CUSTOMERS: number = 10;
  availableCustomers: Object[] = [];
  subscription: Subscription;
  hoursModal: Modal;
  calendarModal: Modal;
  CONSTANT_MIDNIGHT: number = 23;
  bookingHour: string = '';
  hourValues: string[];
  errorText: string = '';



  constructor(
    public nav: NavController, public navParams: NavParams, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public bookingsProvider: BookingProvider, public loadingProvider: LoadingProvider, public modalCtrl: ModalController,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider, public platform: Platform,
    private generalProvider: GeneralProvider, private swalProvider: SwalProvider, public settingsProvider: SettingsProvider,
    public userProvider: UserProvider, private analyticsProvider: AnalyticsProvider
  ) {

    moment.locale('es-ES', {
      monthsShort: 'Ene_Feb_Mar_Abr_May_Jun_Jul_Ago_Set_Oct_Nov_Dic'.split('_')
    });

    this.currentUser = userProvider.getCurrentUser();
    this.store = this.navParams.get('store');
    this.subscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.store.id;
      })
      if (restoExist) {
        this.store = restoExist;
        this.storeChecks();
        this.MAX_CUSTOMERS = restoExist.maxUsQty;
        this.initAvailableCustomers();
      }
    });
    // this.selectedDate = moment(now.format(), moment.ISO_8601).format("MM-DD-YYYY");
    this.displayedDate = "";
    this.selectedDate = null;

    /*     this.selectedDate = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD");
        this.displayedDate = moment(this.selectedDate).format("DD [de] MMM"); */
    this.bookingHours = ['20:00', '20:15', '20:30', '20:45', '21:00', '21:45', '22:00', '22:15'];
    this.generalProvider.getServerTime().then(time => {
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let currentYear = today.year();
      let currentMonth = today.month() + 1;
      let nextMonth = currentMonth + 1;
      let firstDayNextmonth = moment(new Date(currentYear + "-" + nextMonth + "-" + 1));
      this.nextMonth = (firstDayNextmonth.add(1, 'months').date(1).subtract(1, 'days')).format("YYYY-MM-DD");
      this.storeChecks();
    });

    this.analyticsProvider.trackPage(Enums.Views.BOOKING_CREATION);
  }
  initAvailableCustomers() {
    let customers = [];
    this.availableCustomers = [];
    for (let i = 1; i <= this.MAX_CUSTOMERS; i++) {
      customers.push({ text: i.toString(), value: i.toString() })
    }
    this.availableCustomers.push({ name: 'customers', options: customers });
  }
  async storeChecks() {
    this.checkIfItsEditing(this.store);
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      this.commonCodeProvider.storeIsOpen(this.store, time).then((storeOpen) => {
        this.isOpen = storeOpen.status != false;
        this.openText = storeOpen.text;
      });
    });
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      if (this.hoursModal) {
        this.hoursModal.dismiss()
      }
      if (this.calendarModal) {
        this.calendarModal.dismiss();
      }
      this.nav.setRoot(HomePage);
    }
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if (this.calendarModal) this.calendarModal.dismiss();
      if (this.hoursModal) this.hoursModal.dismiss();
    })
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      } else {
        this.nav.setRoot(LandingPage)
      }
    })
  }

  ionViewWillLeave() {
    if (this.subscription) { this.subscription.unsubscribe(); }
    if (this.hoursModal) {
      this.hoursModal.dismiss();
    }
    if (this.calendarModal) {
      this.calendarModal.dismiss();
    }
    this.commonCodeProvider.buttonClickedFalse();
    this.loadingProvider.dismiss();
  }

  showHours() {
    if (!this.displayedDate) {
      return this.swalProvider.showInfo(ERROR_SELECT_DAY, 'info');
    }
    if (this.bookingHours.length < 1) {
      return this.swalProvider.showInfo(ERROR_SHEDULES, 'error');
    }
    this.hoursModal = this.modalCtrl.create(
      HoursModalPage,
      {
        enableBackdropDismiss: true,
        hours: this.bookingHours,
        selectedHour: this.selectedHour
      }
    );
    this.hoursModal.present();

    this.hoursModal.onDidDismiss((selectedHour: string) => {
      this.selectedHour = selectedHour;
    });
  }

  openCalendar() {
    this.loadingProvider.present();
    this.calculateOpenDays(this.store).then(() => {

      this.loadingProvider.dismiss();
      let modal = this.modalCtrl.create(ModalSelectDatePage, {
        selectedDate: this.selectedDate,
        daysConfig: this._daysConfig,
        nextMonth: this.nextMonth
      }, {
        cssClass: "display-block"
      });
      modal.onDidDismiss(date => {
        if (date) {
          this.selectedDate = date;
          this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
          this.getHoursFromDataBase();
        } else {
          this.selectedDate = null;
          this.displayedDate = "";
        }
      });
      modal.present();
    }).catch(() => {
      this.loadingProvider.dismiss();
      this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_CALCULATE_DAY)
    });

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
          if (currentMonth == 12) {
            nextMonth = 1;
            currentYear++;
          }
          let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
          let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
          resolve(this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, 1, store, time));
        } else {
          if (currentMonth == 12) {
            nextMonth = 1;
            currentYear++;
          }
          let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
          let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
          resolve(this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, 1, store, time));
        }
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
      startDay++;
    }
    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + ' 08:00', 'YYYY-MM-DD HH:mm');
      if (store.closedDaysCalendar && store.closedDaysCalendar.length > 0) {
        for (let day of store.closedDaysCalendar) {

          let dayofdate = moment(date).format('YYYY-MM-DD')
          if (dayofdate == moment(day).format('YYYY-MM-DD')) {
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
    }

  }

  getHoursFromDataBase() {
    this.bookingHours = [];
    this.loadingProvider.present();
    if (this.selectedDate) {
      this.storeProvider.getIntervalsOnce(this.store.id).then(intervals => {
        let intervalsArray: any = intervals;
        let date = moment(this.selectedDate, 'YYYY-MM-DD');
        let today = moment().format('YYYY-MM-DD');
        let thisHour = moment().add(this.settingsProvider.getConstantBookingTimeLimit(), "minutes").format('HH:mm');
        let dateOnly = date.format('YYYY-MM-DD');
        let hourStart = date;
        let dayOFweek = date.day();
        let dateEnd = moment(date).add(this.store.stay, 'minutes');
        let hourEnd = dateEnd;
        let dayTomorrow = this.commonCodeProvider.getTomorrow(dayOFweek);
        let interval = intervalsArray[dayOFweek].day
        let intervalTom = intervalsArray[dayTomorrow];
        let intervalToCheck = this.commonCodeProvider.cloneArray(intervalsArray[dayOFweek].day);
        let amountOfIntervals = this.store.stay / INTERVAL_MINUTES;
        if (interval) {
          if (intervalTom) {
            intervalTom = intervalTom.day;
            intervalToCheck = this.commonCodeProvider.concatIntervalArray(intervalToCheck, intervalTom, amountOfIntervals, dateOnly);
          }
          for (let int of interval) {
            if (dateOnly != today || int.hour >= thisHour) {
              hourStart = moment(dateOnly + " " + int.hour, 'YYYY-MM-DD HH:mm');
              hourEnd = moment(dateOnly + " " + int.hour, 'YYYY-MM-DD HH:mm').add(this.store.stay, 'minutes');
              if (this.storeProvider.checkIfItFits(intervalToCheck, dateOnly, hourStart, hourEnd, this.store, this.customerNumber, dayOFweek, amountOfIntervals)) {
                if (int.hour.split(":")[1] == (this.store.stay >= 60 ? '00' : this.store.stay)) {
                  this.bookingHours.push(int.hour);
                }
              }
            }
          }
        }
        this.loadingProvider.dismiss();
        if (this.bookingHours.length == 0) {
          return this.swalProvider.showInfo(ERROR_SHEDULES, 'error');
        }
      });
    }
  }

  async checkBeforeSaveBooking() {
    this.analyticsProvider.logEvent(Enums.LogEvents.BOOKING_STEP2);

    this.customerNumber = Number(this.customerNumber);
    if (Number(this.customerNumber) > Number(this.store.maxUsQty)) {
      return this.swalProvider.showInfo(ERROR_NO_MORE_BOOKINGS, 'error');
    } else if (this.selectedDate == null) {
      return this.swalProvider.showInfo(ERROR_CHOOSE_DAY, 'error');
    } else if (this.selectedHour == null || this.selectedHour == '') {
      return this.swalProvider.showInfo(ERROR_CHOOSE_HOUR, 'error');
    } else if (this.errorText) {
      return this.swalProvider.showInfo(this.errorText, 'error');
    }

    const swal = await this.swalProvider.showBookingConfirm(this.displayedDate, this.selectedHour, this.customerNumber);

    if (!swal.value) {
      this.analyticsProvider.logEvent(Enums.LogEvents.CANCEL_CONFIRM_BOOKING);
    } else {
      this.analyticsProvider.logEvent(Enums.LogEvents.BOOKING_STEP3);
      // fix temporal para no controlar teléfono en Reservas
      this.createBooking(this.customerNumber, this.store);
    }
  }

  createBooking(guestQuantity, store) {
    this.commonCodeProvider.clickButtonCall(() => {
      this.loadingProvider.present('Creando reserva...');
      let date = moment(this.selectedDate + " " + this.selectedHour, 'YYYY-MM-DD HH:mm');

      this.storeProvider.createBookingTransaction(date, guestQuantity, store).then(res => {
        this.generalProvider.getServerTime().then(t => {
          this.bookingsProvider.add(this.store, this.selectedDate, this.selectedHour, this.customerNumber,
            this.bookingObservations, t, this.currentUser.name, this.currentUser.email, this.currentUser.phone).then((x) => {
              this.adminNotificationBadgesProvider.addNotificationBooking(store.id, Enums.bookingStatus.Aceptada)
              this.loadingProvider.dismiss();
              this.userProvider.addBooking();
              this.nav.setRoot(BookingCreationLandingPage, { store: this.store });
              this.commonCodeProvider.buttonClickedFalse();
            }, () => {
              this.loadingProvider.dismiss();
              this.commonCodeProvider.buttonClickedFalse();
              this.swalProvider.showInfo(ERROR_BOOKING, 'error');
            });
        });
      }, () => {
        this.loadingProvider.dismiss();
        this.commonCodeProvider.buttonClickedFalse();
        this.swalProvider.showInfo(ERROR_QUANTITY_BOOKING, 'error');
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
    this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
    this.recalculateAvailableBookings();
  }



  recalculateAvailableBookings() {
    this.loadingProvider.present();
    this.selectedHour = '';
    this.getHoursFromDataBase();
    this.loadingProvider.dismiss();
  }

  generateHourValues(startTime) {
    let getHourNum = Number(startTime.split(':')[0]);
    this.hourValues = [];
    let i = moment().day();
    let date = this.store.daysSchedule[i];
    let closes = this.CONSTANT_MIDNIGHT;
    if (date.secondShift && date.secondCloses) {
      closes = Number(date.secondCloses.split(':')[0]);
    } else if (!date.open24Hours) {
      closes = Number(date.firstCloses.split(':')[0]);
    }
    for (let i = getHourNum; i <= closes; i++) {
      this.hourValues.push('0' + i);
    }
  }
  /**
  * Check time
  * @returns 
  */
  checkTime() {
    return new Promise<any>(async (resolve) => {
      this.errorText = '';
      if (moment(this.selectedDate + " " + this.selectedHour).unix() <= moment().add(BOOKING_MINUTES, 'm').unix()) {
        this.errorText = `${ERROR_SELECT_HOUR} ${moment().add(BOOKING_MINUTES, 'm').format("HH:mm")}`;
      }
      resolve(true);
    });
  }

}
