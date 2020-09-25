import { Component } from '@angular/core';
import { ViewController, ModalController, NavController, Platform, AlertController, Events, MenuController, App } from 'ionic-angular';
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
import { UserProvider, ViewTypes } from '../../providers/user/user';
import { LoadingProvider } from '../../providers/loading/loading';
import { HelpPage } from '../help/help';
import { EnterCodePage } from '../enterCode/enterCode';
import { ERROR_TRANSACTION_TABLE_BUSY, ERROR_INVALID_CODE, ERROR_STORE_ABOUT_TO_CLOSE, ERROR_WRONG_STORE, ERROR_STORE_NOT_INPRODUCTION, ERROR_TAKEAWAY_QR_NOT_FOUND, ERROR_STORE_IS_EDITING, ERROR_MENU_NOT_AVAILABLE, ERROR_STORE_CLOSED, ERROR_MARKET_CLOSED } from '../../providers/errors';
import { NavParams } from 'ionic-angular/navigation/nav-params';
import { Bookings } from '../../models/bookings';
import { BookingProvider } from '../../providers/booking/booking';
import { HomePage } from '../home/home';
import { QR_ACTION_OPEN_TABLE, QR_ACTION_JOIN_TABLE, QR_ACTION_TAKE_AWAY_ON_DEMAND, QR_ACTION_MARKET_PLACE, QR_ACTION_BOOKING } from '../../providers/constants';
import { CategoriesPage } from '../categories/categories';
import { Store } from '../../models/store';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { AboutPage } from '../about/about';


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
    public menuCtrl: MenuController, public navParams: NavParams, public bookingProvider: BookingProvider,
    public appCtrl: App, private analyticsProvider: AnalyticsProvider
  ) {
    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
    });
    this.events.subscribe('dismissJoinTable', res => {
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
    this.analyticsProvider.logButtonClicked('mn_scanQR', 'MODAL_JOIN_TABLE');
    if (!this.clickedScanCode) {
      this.clickedScanCode = true;
    }
    let modal = this.modalCtrl.create(ModalqrPage);
    modal.onDidDismiss((data: any) => {
      try {
        this.barcodeData = data.barcodeData;
        if (this.barcodeData.text) {
          this.showOpenLoader();
          this.evaluateQRCode(this.barcodeData.text);
        }
        if (this.barcodeData.text == "") {
          this.platform.registerBackButtonAction(() => {
            this.navCtrl.setRoot(LandingPage);
            this.hideLoader();
          });
        }
      } catch (e) {
        this.swalProvider.showInfo(e , 'error');
        this.navCtrl.setRoot(LandingPage);
        this.hideLoader();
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
            tableOpening.capacity = table.capacity;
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
        !store.inProduction?this.swalProvider.showInfo(ERROR_STORE_NOT_INPRODUCTION, 'error'):this.swalProvider.showInfo(ERROR_STORE_IS_EDITING, 'error');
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
    this.analyticsProvider.logButtonClicked('mn_enterCode', 'MODAL_JOIN_TABLE');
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

  evaluateQRCode(code) {
    return new Promise<any>((resolve, reject) => {
      try {
        let removeLink = code.split("?")
        let codeAction = removeLink[1].split("-");
        let codeDecoded;
        let codeDecodedTables;
        if (codeAction.length <= 1) {
          codeDecoded = atob(removeLink[1]);
          codeDecodedTables = codeDecoded.split("_");
          this.storeProvider.getStoreById(codeDecodedTables[0]).then(s => {
            if(this.validateStore(s)){
             resolve(this.tableProvider.getTableByQRCode(codeDecodedTables[1], codeDecodedTables[0]));
            }
            else{
             this.hideLoader();
             reject(this.swalProvider.show('El restaurante no esta disponible en este momento. Intente mas tarde', {title:'Error', showConfirmButton: true, showCancelButton: false, type: 'error', confirmButtonText: 'aceptar'}));
            }
          });
        } else {
          switch (Number(codeAction[0])) {
            case QR_ACTION_OPEN_TABLE: {
              codeDecoded = atob(codeAction[1]);
              codeDecodedTables = codeDecoded.split("_");
              this.storeProvider.getStoreById(codeDecodedTables[0]).then(s => {
                if(this.validateStore(s)){
                  resolve(this.tableProvider.getTableByQRCode(codeDecodedTables[1], codeDecodedTables[0]));
                }
                else{
                  this.hideLoader();
                  reject(this.swalProvider.show('El restaurante no esta disponible en este momento. Intente mas tarde', {title:'Error', showConfirmButton: true, showCancelButton: false, type: 'error', confirmButtonText: 'aceptar'}));
                }
              });
              break;
            }
            case QR_ACTION_JOIN_TABLE: {
              codeDecoded = atob(codeAction[1]);
              codeDecodedTables = codeDecoded.split("_");
              resolve(this.tableProvider.getJoinTableByCode(codeDecodedTables[0], codeDecodedTables[1]));
              break;
            }
            case QR_ACTION_TAKE_AWAY_ON_DEMAND: {
              let store = this.storeProvider.getStoreByTakeAwayQR(codeAction[1]);
              if(this.validateStore(store)){
                if (store) {
                  this.dismiss();
                  this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
                  this.appCtrl.getRootNav().push(CategoriesPage, {
                    isTakeAway: true, store: store, immediateTA: true
                  });
                } else {
                  this.swalProvider.showInfo(ERROR_TAKEAWAY_QR_NOT_FOUND, 'error');
                }
              }
              else{
                reject(this.swalProvider.show('El restaurante no esta disponible en este momento. Intente mas tarde', {title:'Error', showConfirmButton: true, showCancelButton: false, type: 'error', confirmButtonText: 'aceptar'}));
                this.hideLoader();
              }
              break;
            }
            case QR_ACTION_MARKET_PLACE: {
              let result = this.storeProvider.getStoresByMarketQR(codeAction[1]);
              if (result && result.length > 0) {
                this.validateMarket(result);
                this.userProvider.setNavigation(ViewTypes.MARKET_PLACE);
                this.dismiss();
                this.appCtrl.getRootNav().push(HomePage, { market: result[0].market })
              } else {
                throw ERROR_INVALID_CODE;
              }
              break;
            }
            case QR_ACTION_BOOKING: {
              //DO SOMETHING HERE
            }
          }
          resolve();
        }
      } catch (e) {
        this.swalProvider.showInfo(e, 'error');
        this.hideLoader();
        reject(e);
      }
    });
  }

  private validateMarket(result: Store[]) {
    let isAtLeastOneOpen = false;
    for (let i = 0; i < result.length && !isAtLeastOneOpen; i++) {
      if (result[i].availability || result[i].categoryStore.find(c => c.isActive))
        isAtLeastOneOpen = true;
    }
    if (!isAtLeastOneOpen)
      throw ERROR_MARKET_CLOSED;
  }

  validateStore(store: Store){
    if(!store.availability || !store.categoryStore.find(c => c.isActive))
      return false;
    return true;
  }

}
