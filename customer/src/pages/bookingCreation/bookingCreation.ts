import { Component } from '@angular/core';
import { NavController, NavParams, Platform, Modal } from 'ionic-angular';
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
import { LoadingProvider } from '../../providers/loading/loading';
import { INTERVAL_MINUTES } from '../../providers/constants';
import { User } from '../../models/user';
import { SendCodePhonePage } from '../verify-number-phone/verify-number-phone';
import { LandingPage } from '../landing/landing';
import { AnalyticsProvider } from '../../providers/analytics/analytics';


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


  constructor(
    public nav: NavController, public navParams: NavParams, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public bookingsProvider: BookingProvider, public loadingProvider: LoadingProvider, public modalCtrl: ModalController,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider, public platform: Platform,
    private generalProvider: GeneralProvider, private swalProvider: SwalProvider, public settingsProvider: SettingsProvider,
    public userProvider: UserProvider, private analyticsProvider: AnalyticsProvider
  ) {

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
    this.availableCustomers = [];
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
      let result = this.commonCodeProvider.storeIsOpen(this.store, time);
      this.isOpen = result.status != false;
      this.openText = result.text;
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
      this.nav.push(HomePage);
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
      return this.swalProvider.showInfo("Seleccione un día para ver horarios", 'info');
    }
    if (this.bookingHours.length < 1) {
      return this.swalProvider.showInfo(
        'Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado.',
        'error'
      );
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
    this.loadingProvider.present('Cargando...');

    this.selectedHour = '';
    this.calculateOpenDays(this.store).then(res => {
      moment.locale('es-ES', {
        monthsShort: 'Ene_Feb_Mar_Abr_May_Jun_Jul_Ago_Set_Oct_Nov_Dic'.split('_')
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
      this.calendarModal = this.modalCtrl.create(CalendarModal, {
        options: options
      });
      this.calendarModal.present();
      this.loadingProvider.dismiss();

      this.calendarModal.onDidDismiss((date: CalendarResult, type: string) => {
        if (date) {
          this.selectedDate = date;
          this.displayedDate = moment(this.selectedDate.string).format("DD [de] MMM");
          this.getHoursFromDataBase();
        } else {
          this.selectedDate = null;
          this.displayedDate = "";
        }
      });
    }).catch(() => { this.loadingProvider.dismiss(); });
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
          this.generateDaysArrayForMonth(currentYear, currentMonth, daysLength, todayNum, store, time).then(res => {
            if (currentMonth == 12) {
              nextMonth = 1;
              currentYear++;
            }
            let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
            let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
            resolve(this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, 1, store, time));
          });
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
    }
    return this.storeProvider.checkClosedDaysAndGeneratArray(store).then(res => {
      let closedDay: any = res;
      for (var i = startDay; i <= monthLength; i++) {
        let date = moment(currentYear + "-" + currentMonth + "-" + i + ' 08:00', 'YYYY-MM-DD HH:mm');
        if (closedDay && closedDay.length > 0) {
          for (let day of closedDay) {
            let dayofdate = moment(date).day();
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
    })
  }

  getHoursFromDataBase() {
    this.bookingHours = [];
    this.loadingProvider.present('cargando horarios');
    if (this.selectedDate) {
      this.storeProvider.getIntervalsOnce(this.store.id).then(intervals => {
        let intervalsArray: any = intervals;
        let date = moment(this.selectedDate.string, 'YYYY-MM-DD');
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
                this.bookingHours.push(int.hour);
              }
            }
          }
        }
        this.loadingProvider.dismiss();
        if (this.bookingHours.length == 0) {
          return this.swalProvider.showInfo(
            'Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado.',
            'error'
          );
        }
      });
    }
  }

  checkBeforeSaveBooking() {
    this.analyticsProvider.logButtonClicked('mn_bookingStep2_checkBeforeSaveBooking', 'BOOKING_CREATION')
    this.customerNumber = Number(this.customerNumber);
    if (Number(this.customerNumber) > Number(this.store.maxUsQty)) {
      return this.swalProvider.showInfo('Éste restaurante no acepta más reservas de momento.', 'error');
    }
    if (this.selectedDate == null) {
      return this.swalProvider.showInfo('Elija un día por favor', 'error');
    }
    if (this.selectedHour == null || this.selectedHour == '') {
      return this.swalProvider.showInfo('Elija un horario por favor', 'error');
    }
    this.swalProvider.showBookingConfirm(this.displayedDate, this.selectedHour, this.customerNumber);
    let btn = document.getElementById("btnCreateBookingOk");
    btn.addEventListener("click", () => {
      this.analyticsProvider.logButtonClicked('mn_bookingStep3_confirmBooking', 'BOOKING_CREATION')
      if (!this.currentUser.phoneVerified) {
        Swal.close();
        let modal = this.modalCtrl.create(SendCodePhonePage);
        modal.present();
        modal.onDidDismiss(response => {
          if (response && response.verified === true) {
            this.createBooking(this.customerNumber, this.store);
          }
        });
      } else {
        this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300); 
        this.createBooking(this.customerNumber, this.store);
      }

    });

    let btn2 = document.getElementById("btnCreateBookingCancel");
    btn2.addEventListener("click", () => {
      this.analyticsProvider.logButtonClicked('mn_cancelConfirmBooking', 'BOOKING_CREATION');
      this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300);
    });
  }

  createBooking(guestQuantity, store) {    
    this.commonCodeProvider.clickButtonCall(() => {
      this.loadingProvider.present('Creando reserva...');
      let date = moment(this.selectedDate.string + " " + this.selectedHour, 'YYYY-MM-DD HH:mm');
      
      this.storeProvider.createBookingTransaction(date, guestQuantity, store).then(res => {
        this.generalProvider.getServerTime().then(t => {
          this.bookingsProvider.add(this.store, this.selectedDate, this.selectedHour, this.customerNumber,
            this.bookingObservations, t, this.currentUser.name, this.currentUser.email).then((x) => {
              this.adminNotificationBadgesProvider.addNotificationBooking(store.id, Enums.bookingStatus.Aceptada)
              this.loadingProvider.dismiss();
              this.userProvider.addBooking();
              this.nav.setRoot(BookingCreationLandingPage, { store: this.store, bookingRef: x.id });
              this.commonCodeProvider.buttonClickedFalse();
            }, () => {
              this.loadingProvider.dismiss();
              this.commonCodeProvider.buttonClickedFalse();
              this.swalProvider.showInfo('Ocurrió un problema con tu reserva', 'error');
            });
        });
      }, () => {
        this.loadingProvider.dismiss();
        this.commonCodeProvider.buttonClickedFalse();
        this.swalProvider.showInfo('La hora no está disponible para esa cantidad de personas', 'error');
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

  recalculateAvailableBookings() {
    this.loadingProvider.present('Cargando horarios...');
    this.selectedHour = '';
    this.getHoursFromDataBase();
    this.loadingProvider.dismiss();
  }

}
