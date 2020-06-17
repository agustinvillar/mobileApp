import { Component } from '@angular/core';
import { ViewController, ModalController, NavController, Platform, AlertController, Events, MenuController } from 'ionic-angular';
import { ModalqrPage } from '../modalqr/modalqr';
import { TableProvider } from '../../providers/table/table';
import { LandingPage } from '../landing/landing';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { SwalProvider } from '../../providers/swal/swal';
import { GeneralProvider } from '../../providers/API/general/general';
import moment from 'moment';
import { TableOpening } from '../../models/tableOpening';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { LoadingProvider } from '../../providers/loading/loading';
import { HelpPage } from '../help/help';
import { EnterCodePage } from '../enterCode/enterCode';
import { NOT_SHOW_STORE_BEYOND } from '../../providers/constants';
import { ERROR_TRANSACTION_TABLE_BUSY, ERROR_INVALID_CLODE, ERROR_STORE_ABOUT_TO_CLOSE, ERROR_NOT_IN_STORE } from '../../providers/errors';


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

  constructor(
    public viewCtrl: ViewController, public modalCtrl: ModalController, public navCtrl: NavController,
    public loadingProvider: LoadingProvider, public tableProvider: TableProvider, public platform: Platform,
    public alertCtrl: AlertController, public events: Events, private swalProvider: SwalProvider,
    public userProvider: UserProvider, private generalProvider: GeneralProvider,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider, public menuCtrl: MenuController
  ) {
    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
    });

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
        this.swalProvider.showInfo(ERROR_INVALID_CLODE, 'error');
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
          this.tableProvider.getTableByQRCode(this.barcodeData.text);
          this.showOpenLoader();
        }
        if (this.barcodeData.text == "") {
          this.platform.registerBackButtonAction(() => {
            this.navCtrl.setRoot(LandingPage);
          });
        }
      } catch (e) {
        this.swalProvider.showInfo(ERROR_INVALID_CLODE, 'error');
      }
    });
    modal.present();
  }

  openTable(table, time) {
    this.storeProvider.getStoreById(table.storeId).then(res => {
      let store: any = res;
      if (this.getIfOpen(store, time)) {
        this.userProvider.updateUserPosition().then(() => {
          store.distanceFromUser = this.distance(this.user.lat, this.user.long, store.lat, store.long);
          if (store.distanceFromUser <= NOT_SHOW_STORE_BEYOND) {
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
            tableOpening.capacity = table.capacity;
            tableOpening.userEmail = this.user.email;
            this.tableProvider.registerTableOpeningAndFamily(tableOpening, this.tableOpeningFamily).then(suc => {
              this.hideLoader();
              this.dismiss();
              this.events.unsubscribe('foundTableToOpenQR');
            }, (err) => {
              this.hideLoader();
              this.swalProvider.showInfo(err, 'error');
            })
          } else {
            this.hideLoader();
            this.swalProvider.showInfo(ERROR_NOT_IN_STORE, 'error');
          }
        });
      } else {
        this.hideLoader();
        this.swalProvider.showInfo(ERROR_STORE_ABOUT_TO_CLOSE, 'error');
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
  }

}
