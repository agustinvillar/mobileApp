import { Component } from '@angular/core';
import { ViewController, ModalController, NavController, Platform, AlertController, Events, MenuController, App } from 'ionic-angular';
import { QrScannerPage } from '../qrScanner/qrScanner';
import { TableProvider } from '../../providers/table/table';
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
import { ERROR_TRANSACTION_TABLE_BUSY, ERROR_INVALID_CODE, ERROR_STORE_ABOUT_TO_CLOSE, ERROR_STORE_NOT_INPRODUCTION, ERROR_TAKEAWAY_QR_NOT_FOUND, ERROR_STORE_IS_EDITING, ERROR_MARKET_CLOSED, ERROR_STORE_UNAVAILABLE, ERROR_TRY_AGAIN, ERROR_INVALID_CODE_NOT_EXISTS } from '../../providers/errors';
import { NavParams } from 'ionic-angular/navigation/nav-params';
import { Bookings } from '../../models/bookings';
import { BookingProvider } from '../../providers/booking/booking';
import { HomePage } from '../home/home';
import { QR_ACTION_OPEN_TABLE, QR_ACTION_JOIN_TABLE, QR_ACTION_TAKE_AWAY_ON_DEMAND, QR_ACTION_MARKET_PLACE, QR_ACTION_BOOKING, SEMI_BORDER_BOX_IMG } from '../../providers/constants';
import { CategoriesPage } from '../categories/categories';
import { Store } from '../../models/store';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogProvider } from '../../providers/log/log';
import { ErrorLog } from '../../models/ErrorLog';

@Component({
    selector: 'page-modalJoinTable',
    templateUrl: 'modalJoinTable.html',
})
export class ModalJoinTablePage {
    clickedScanCode = false;
    clickedInputCode = false;
    user: User;
    tableOpeningFamily: TableOpeningFamily;
    preSelectedStore: string;
    booking: Bookings;
    /**
     * Define img qr
     */
    readonly SEMI_BORDER_BOX_IMG: string = SEMI_BORDER_BOX_IMG;
    constructor(
        public viewCtrl: ViewController,
        public modalCtrl: ModalController,
        public navCtrl: NavController,
        public loadingProvider: LoadingProvider,
        public tableProvider: TableProvider,
        public platform: Platform,
        public alertCtrl: AlertController,
        public events: Events,
        private swalProvider: SwalProvider,
        public userProvider: UserProvider,
        private generalProvider: GeneralProvider,
        public storeProvider: StoreProvider,
        public commonCodeProvider: CommonCodeProvider,
        public menuCtrl: MenuController,
        public navParams: NavParams,
        public bookingProvider: BookingProvider,
        public appCtrl: App,
        private analyticsProvider: AnalyticsProvider,
        public logProvider: LogProvider
    ) {
        this.loadingProvider.present();
        this.userProvider.getCurrent().take(1).subscribe(usu => {
            this.user = usu;
        });
        this.events.subscribe('dismissJoinTable', () => this.dismiss())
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
                    this.openTable(table, this.generalProvider.serverTime);
                }
            } else {
                this.hideLoader();
                this.swalProvider.showInfo(ERROR_INVALID_CODE, 'error');
            }
            this.clickedScanCode = false;
            this.clickedInputCode = false;
        });
        this.scanQR();
    }
    ionViewDidEnter() {
        this.menuCtrl.enable(true);
    }
    /**
     * Show Loader
     */
    showOpenLoader() {
        this.loadingProvider.present('Procesando código...');
    }
    /**
     * Open QR Scanner
     */
    scanQR() {
        this.loadingProvider.dismiss();
        this.analyticsProvider.logEvent('mn_scanQR', 'MODAL_JOIN_TABLE');
        if (!this.clickedScanCode) {
            this.clickedScanCode = true;
        }
        let modal = this.modalCtrl.create(QrScannerPage, {}, {
            cssClass: "display-block"
        });
        modal.onDidDismiss(data => {
            if (data == "") {
                this.dismiss();
            } else {
                this.processQR(data)
            }
        });
        modal.present();
    }
    /**
     * process QR
     * @param data 
     * @returns 
     */
    processQR(data) {
        if (!data) {
            return this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
        }
        if (!data.closed) {
            this.showOpenLoader();
            this.evaluateQRCode(data).catch(err => {
                this.analyticsProvider.logEvent('err_badQRCode', 'MODAL_JOIN_TABLE');
                this.swalProvider.showInfo(ERROR_INVALID_CODE_NOT_EXISTS, 'error');
                const error: ErrorLog = {
                    error: JSON.stringify(err),
                    extraData: {
                        qrData: data,
                        error: err.toString()
                    },
                    userId: this.user.email,
                    page: "ModalJoinTablePage",
                    function: "processQR",
                    module: "mobileApp"
                }
                this.logProvider.addError(error)
                this.logProvider.logErrors(error);
                this.hideLoader();
            });
        }
    }
    /**
     * Open scanned table
     * @param table 
     * @param time 
     */
    async openTable(table, time) {
        try {
            const store: Store = await this.storeProvider.getStoreById(table.storeId);
            if (store.inProduction && !store.isEditing) {
                if (this.getIfOpen(store, time)) {
                    const now = moment(time, 'YYYY-MM-DD HH:mm');
                    const createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
                    let tableOpening = new TableOpening();
                    tableOpening.id = Date.now().toString();
                    tableOpening.userId = this.tableProvider.getUserId();
                    tableOpening.storeId = store.id;
                    tableOpening.storeName = store.name;
                    tableOpening.tableNumber = table.numberId;
                    tableOpening.tableNumberToShow = this.commonCodeProvider.getTableNumberToShow(table);
                    tableOpening.userName = this.user.name;
                    tableOpening.closed = false;
                    tableOpening.openedAt = createdAt;
                    tableOpening.orders = [];
                    tableOpening.totalToPay = 0;
                    tableOpening.totalToPayWithPropina = 0;
                    tableOpening.totalToPayWithSurcharge = 0;
                    tableOpening.totalPaidByClient = 0;
                    tableOpening.propina = 0;
                    tableOpening.userEmail = this.user.email;
                    tableOpening.capacity = table.capacity;
                    let waiter = null;
                    if (!this.tableOpeningFamily && store.automaticTableAssignment) {
                        waiter = await this.checkWaiterToAssign(tableOpening, store);
                    }
                    try {
                        await this.tableProvider.registerTableOpeningAndFamily(
                            tableOpening,
                            this.tableOpeningFamily,
                            this.booking ? this.booking.id : null,
                            this.booking ? this.booking.bookingObservations : null,
                            waiter
                        );
                        this.events.unsubscribe('foundTableToOpenQR');
                        this.hideLoader();
                    } catch (err) {
                        this.hideLoader();
                        this.swalProvider.showInfo(err, 'error');
                    }
                } else {
                    this.hideLoader();
                    this.swalProvider.showInfo(ERROR_STORE_ABOUT_TO_CLOSE, 'error');
                }
            } else {
                this.hideLoader();
                !store.inProduction ? this.swalProvider.showInfo(ERROR_STORE_NOT_INPRODUCTION, 'error') : this.swalProvider.showInfo(ERROR_STORE_IS_EDITING, 'error');
            }
        } catch (err) {
            this.analyticsProvider.logEvent('err_getStoreJoinTable', 'MODAL_JOIN_TABLE');
            this.swalProvider.showInfo(err, 'error');
        }
    }
    /**
     * Check if the table has already been scanned
     * @param tableOpening 
     * @param store 
     * @returns 
     */
    async checkWaiterToAssign(tableOpening, store) {
        let currentTime = this.generalProvider.getCalculatedTime();
        let openingDayOfWeek = currentTime.day();
        let currentTimeFormat = currentTime.format('HH:mm');
        let waiters: Array < User > = await this.userProvider.getWaitersOnce(store.id);
        if (waiters && waiters.length) {
            for (let waiter of waiters) {
                if (waiter.waiterShiftsDays && waiter.waiterShiftsDays.length) {
                    for (let dayOfWeek of waiter.waiterShiftsDays) {
                        if (dayOfWeek.day == openingDayOfWeek) {
                            for (let shift of dayOfWeek.shifts) {
                                if (shift.tables && shift.tables.length &&
                                    shift.timeStart <= currentTimeFormat && shift.timeEnd > currentTimeFormat) {
                                    for (let table of shift.tables) {
                                        if (table.numberId == tableOpening.tableNumber) return waiter;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        return null;
    }
    /**
     * Get data store open
     * @param store 
     * @param time 
     * @returns 
     */
    getIfOpen(store: Store, time) {
        let result = this.commonCodeProvider.storeIsOpen(store, time);
        return result && result.closes && result.closes.isAfter(time)
    }
    distance(lat1, lon1, lat2, lon2) {
        let p = 0.017453292519943295; // Math.PI / 180
        let c = Math.cos;
        let a = 0.5 - c((lat2 - lat1) * p) / 2 +
            c(lat1 * p) * c(lat2 * p) *
            (1 - c((lon2 - lon1) * p)) / 2;
        return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
    }
    /**
     * hide preloader
     */
    hideLoader() {
        this.loadingProvider.dismiss();
    }
    /**
     * hide page
     */
    dismiss() {
        this.loadingProvider.present();
        this.viewCtrl.dismiss();
        this.loadingProvider.dismiss()
        this.events.unsubscribe('foundTableToOpenQR');
        this.events.unsubscribe('dismissJoinTable');
    }
    /**
     * process Qr
     * @param code 
     * @returns 
     */
    async evaluateQRCode(code) {
        return new Promise < any > ((resolve, reject) => {
            let removeLink = code.split("?")
            let codeAction = removeLink[1].split("-");
            let codeDecoded;
            let codeDecodedTables;
            if (codeAction.length <= 1) {
                codeDecoded = atob(removeLink[1]);
                codeDecodedTables = codeDecoded.split("_");
                this.storeProvider.getStoreById(codeDecodedTables[0]).then(store => {
                    if (this.validateStore(store)) {
                        this.restoChargeCutlery(store).then((data) => {
                            if (data) {
                                this.analyticsProvider.logEvent('mn_openTable', 'MODAL_JOIN_TABLE');
                                this.tableProvider.getTableByQRCode(codeDecodedTables[1], codeDecodedTables[0]);
                            } else {
                                this.hideLoader();
                            }
                        });
                    } else {
                        this.hideLoader();
                        this.swalProvider.showInfo(ERROR_STORE_UNAVAILABLE, 'error');
                    }
                    this.viewCtrl.dismiss();
                }).catch(() => {
                    this.swalProvider.showInfo(ERROR_STORE_UNAVAILABLE, 'error');
                    this.hideLoader();
                    this.viewCtrl.dismiss();
                });
            } else {
                switch (Number(codeAction[0])) {
                    case QR_ACTION_OPEN_TABLE: {
                        codeDecoded = atob(codeAction[1]);
                        codeDecodedTables = codeDecoded.split("_");
                        this.userProvider.setNavigation(ViewTypes.EAT_IN_RESTAURANT);
                        this.storeProvider.getStoreById(codeDecodedTables[0]).then(store => {
                            if (this.validateStore(store)) {
                                this.restoChargeCutlery(store).then((data) => {
                                    if (data) {
                                        this.analyticsProvider.logEvent('mn_openTable', 'MODAL_JOIN_TABLE');
                                        this.tableProvider.getTableByQRCode(codeDecodedTables[1], codeDecodedTables[0]);
                                    } else {
                                        this.hideLoader();
                                    }
                                });
                            } else {
                                this.hideLoader();
                                this.swalProvider.showInfo(ERROR_STORE_UNAVAILABLE, 'error');
                            }
                            this.viewCtrl.dismiss();
                        }).catch(err => {
                            this.hideLoader();
                            this.swalProvider.showInfo(err, 'error');
                            this.viewCtrl.dismiss();
                        });
                        break;
                    }
                    case QR_ACTION_JOIN_TABLE: {
                        codeDecoded = atob(codeAction[1]);
                        codeDecodedTables = codeDecoded.split("_");
                        this.userProvider.setNavigation(ViewTypes.EAT_IN_RESTAURANT)
                        this.tableProvider.getJoinTableByCode(codeDecodedTables[0], codeDecodedTables[1]).then(res => {
                            resolve(null);
                        }, err => {
                            reject(err);
                        });
                        this.hideLoader();
                        this.viewCtrl.dismiss();
                        break;
                    }
                    case QR_ACTION_TAKE_AWAY_ON_DEMAND: {
                        let store = this.storeProvider.getStoreByTakeAwayQR(codeAction[1]);
                        if (this.validateStore(store)) {
                            if (store) {
                                this.dismiss();
                                this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
                                this.appCtrl.getRootNav().push(CategoriesPage, {
                                    isTakeAway: true,
                                    store: store,
                                    immediateTA: true
                                });
                            } else {
                                this.swalProvider.showInfo(ERROR_TAKEAWAY_QR_NOT_FOUND, 'error');
                            }
                        } else {
                            this.swalProvider.showInfo(ERROR_STORE_UNAVAILABLE, 'error');
                        }
                        this.hideLoader();
                        this.viewCtrl.dismiss();
                        break;
                    }
                    case QR_ACTION_MARKET_PLACE: {
                        let result = this.storeProvider.getStoresByMarketQR(codeAction[1]);
                        if (result && result.length > 0) {
                            if (this.validateMarket(result)) {
                                this.userProvider.setNavigation(ViewTypes.MARKET_PLACE);
                                this.dismiss();
                                this.appCtrl.getRootNav().push(HomePage, {
                                    market: result[0].market
                                })
                            } else {
                                this.swalProvider.showInfo(ERROR_MARKET_CLOSED, 'error');
                            }
                        } else {
                            this.swalProvider.showInfo(ERROR_INVALID_CODE, 'error');
                        }
                        this.hideLoader();
                        this.viewCtrl.dismiss();
                        break;
                    }
                    case QR_ACTION_BOOKING: {
                        //DO SOMETHING HERE
                        this.hideLoader();
                        this.viewCtrl.dismiss();
                        resolve(null);
                        break;
                    }
                    default: {
                        this.swalProvider.showInfo(ERROR_INVALID_CODE, 'error');
                        this.hideLoader();
                        this.viewCtrl.dismiss();
                    }
                }
            }
        });
    }
    /**
     * validate market
     * @param result 
     * @returns 
     */
    private validateMarket(result: Store[]) {
        for (let i = 0; i < result.length; i++) {
            if (result[i].availability && result[i].categoryStore.find(c => c.isActive || c.isActive == null || c.isActive == undefined))
                return true;
            return false;
        }
    }
    /**
     * validate if the restaurant is available
     * @param store 
     * @returns 
     */
    validateStore(store: Store) {
        if (!store.availability || !store.categoryStore.find(c => c.isActive || c.isActive == null || c.isActive == undefined))
            return false;
        return true;
    }
    /**
     * validate if the restaurant charges cutlery
     * @param store 
     */
    async restoChargeCutlery(store: Store) {
        if (store.culteryPrice) {
            const swal = await this.swalProvider.showCutlery(store.culteryPrice);
            if (!swal.value) {
                return false
            };
        }
        return true;
    }
}