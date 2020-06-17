import { Component } from '@angular/core';
import { NavController, NavParams, AlertController } from 'ionic-angular';
import moment from 'moment';
import { BookingProvider } from "../../providers/booking/booking";
import { TableProvider } from "../../providers/table/table";
import { TableOpening } from "../../models/tableOpening";
import { StoreProvider } from "../../providers/store/store";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import { TableOpeningLandingPage } from "../tableOpeningLanding/tableOpeningLanding";
import { GeneralProvider } from '../../providers/API/general/general';
import { UserProvider } from '../../providers/user/user';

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
    private generalProvider: GeneralProvider, public userProvider:UserProvider) {
    this.userId = tableProvider.getUserId();
    this.store = this.navParams.get('store');
    this.booking = this.navParams.get('booking');
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      this.isOpen = commonCodeProvider.storeIsOpen(this.store,time).status;
      this.tableNumber = this.booking.table;
    });


    //this.store = storeProvider.getStoreInUse();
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
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      let tableOpening = new TableOpening();
      tableOpening.id = Date.now().toString();
      tableOpening.userId = this.userId;
      tableOpening.storeId = store.id;
      tableOpening.tableNumber = this.tableNumber;
      tableOpening.closed = false;
      tableOpening.openedAt = createdAt;
      tableOpening.orders = [];
      tableOpening.userEmail = this.userProvider.getCurrentUser().email;
      this.tableProvider.registerTableOpeningAndFamily(tableOpening, null, this.booking.id,this.booking.bookingObservations).then(()=>{}, () => {
   
        // this.swalProvider.showInfo('no se ha podido abrir la mesa', 'error');
      })
    });
  }

  bookingOnDay(time) {
      moment(time, 'YYYY-MM-DD HH:mm');
      let now = moment(time, 'YYYY-MM-DD HH:mm').format("YYYY-MM-DD");
      return this.booking.bookingOnDay = (this.booking.bookingDate == now);
  }
}
