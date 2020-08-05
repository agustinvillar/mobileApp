import { Component } from '@angular/core';
import { AlertController, Events, MenuController, ModalController, NavController, Platform, ViewController } from 'ionic-angular';
import { NavParams } from 'ionic-angular/navigation/nav-params';
import moment from 'moment';
import { Bookings } from '../../models/bookings';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { ERROR_INVALID_CODE, ERROR_STORE_ABOUT_TO_CLOSE, ERROR_STORE_IS_EDITING, ERROR_STORE_NOT_INPRODUCTION, ERROR_TRANSACTION_TABLE_BUSY, ERROR_WRONG_STORE } from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from '../../providers/store/store';
import { SwalProvider } from '../../providers/swal/swal';
import { TableProvider } from '../../providers/table/table';
import { UserProvider } from '../../providers/user/user';
import { EnterCodePage } from '../enterCode/enterCode';
import { HelpPage } from '../help/help';
import { LandingPage } from '../landing/landing';
import { ModalqrPage } from '../modalqr/modalqr';


@Component({
  selector: 'page-modalJoinTable',
  templateUrl: 'modalJoinTable.html',
})
export class ModalJoinTablePage {
  clickedScanCode = false;
  clickedInputCode = false;
  user: User;
  tableOpeningFamily: TableOpeningFamily;
  barcodeData: any;
  preSelectedStore: string;
  booking: Bookings;

  constructor(
    public viewCtrl: ViewController, public modalCtrl: ModalController, public navCtrl: NavController,
    public loadingProvider: LoadingProvider, public tableProvider: TableProvider, public platform: Platform,
    public alertCtrl: AlertController, public events: Events, private swalProvider: SwalProvider,
    public userProvider: UserProvider, private generalProvider: GeneralProvider,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider,
    public menuCtrl: MenuController, public navParams: NavParams, public bookingProvider: BookingProvider
  ) {
    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
    });
    this.events.subscribe('dismissJoinTable', () => {
      this.dismiss();
    })
    this.platform.registerBackButtonAction(() => {
      this.dismiss();
    });
    this.preSelectedStore = this.navParams.get('storeId');
    this.booking = this.navParams.get('booking');
    this.events.subscribe('foundTableToOpenQR', (table) => {
      if (table && table != null) {
        this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
        if (table.isBusy && this.tableOpeningFamily == null) {
          this.hideLoader();
          this.swalProvider.showInfo(
            ERROR_TRANSACTION_TABLE_BUSY,
            'warning'
          );
        } else {
          this.generalProvider.getServerTime().then(time => {
            this.openTable(table, time);
          });
        }
      } else {
        this.hideLoader();
        this.swalProvider.showInfo(ERROR_INVALID_CODE, 'error');
      }
      this.clickedScanCode = false;
      this.clickedInputCode = false;

    });
  }

  ionViewDidEnter() {
    this.menuCtrl.enable(true);
  }

  showOpenLoader() {
    this.loadingProvider.present('Procesando código...');
  }

  scanQR() {
    if (!this.clickedScanCode) {
      this.clickedScanCode = true;
    }
    let modal = this.modalCtrl.create(ModalqrPage);
    modal.onDidDismiss((data: any) => {
      try {
        this.barcodeData = data.barcodeData;
        if (this.barcodeData.text) {
          this.tableProvider.getTableByQRCode(this.barcodeData.text, this.preSelectedStore).then(() => {
            this.showOpenLoader();
          }, e => {
            if (e == ERROR_WRONG_STORE) {
              this.swalProvider.showInfo(ERROR_WRONG_STORE, 'error');
            } else {
              this.swalProvider.showInfo(ERROR_INVALID_CODE, 'error');
            }
          })
        }
        if (this.barcodeData.text == "") {
          this.platform.registerBackButtonAction(() => {
            this.navCtrl.setRoot(LandingPage);
          });
        }
      } catch (e) {

      }
    });
    modal.present();
  }

  openTable(table, time) {
    this.storeProvider.getStoreById(table.storeId).then(res => {
      let store: any = res;
      if (store.inProduction && !store.isEditing) {
        if (this.getIfOpen(store, time)) {
          this.userProvider.updateUserPosition().then(() => {
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
            let tableOpening = new TableOpening();
            tableOpening.id = Date.now().toString();
            tableOpening.userId = this.tableProvider.getUserId();
            tableOpening.storeId = store.id;
            tableOpening.tableNumber = table.numberId;
            tableOpening.userName = this.user.name;
            tableOpening.closed = false;
            tableOpening.openedAt = createdAt;
            tableOpening.orders = [];
            tableOpening.totalToPay = 0;
            tableOpening.userEmail = this.user.email;
            this.tableProvider.registerTableOpeningAndFamily(tableOpening, this.tableOpeningFamily, this.booking ? this.booking.id : null, this.booking ? this.booking.bookingObservations : null).then(suc => {
              this.events.unsubscribe('foundTableToOpenQR');
            }, (err) => {
              this.hideLoader();
              this.swalProvider.showInfo(err, 'error');
            })
          });
        } else {
          this.hideLoader();
          this.swalProvider.showInfo(ERROR_STORE_ABOUT_TO_CLOSE, 'error');
        }
      } else {
        this.hideLoader();
        !store.inProduction ? this.swalProvider.showInfo(ERROR_STORE_NOT_INPRODUCTION, 'error') : this.swalProvider.showInfo(ERROR_STORE_IS_EDITING, 'error');
      }
    });
  }


  getIfOpen(store, time) {
    return this.commonCodeProvider.storeIsOpen(store, time).status != false;;
  }

  distance(lat1, lon1, lat2, lon2) {
    let p = 0.017453292519943295;    // Math.PI / 180
    let c = Math.cos;
    let a = 0.5 - c((lat2 - lat1) * p) / 2 +
      c(lat1 * p) * c(lat2 * p) *
      (1 - c((lon2 - lon1) * p)) / 2;

    return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
  }

  enterCode() {
    this.navCtrl.push(EnterCodePage);
  }

  goToFAQ() {
    this.navCtrl.push(HelpPage);
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss();
    this.events.unsubscribe('foundTableToOpenQR');
    this.events.unsubscribe('dismissJoinTable');
  }

}
