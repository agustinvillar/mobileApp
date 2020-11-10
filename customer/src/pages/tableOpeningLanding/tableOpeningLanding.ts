import { Component } from '@angular/core';
import { NavController, NavParams, Events, MenuController, Platform } from 'ionic-angular';
import { CartPage } from "../cart/cart";
import { CategoriesPage } from "../categories/categories";
import { CloseTableCheckoutPage } from "../closeTableCheckout/closeTableCheckout";
import { OrderProvider } from "../../providers/order/order";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
import { UserProvider } from "../../providers/user/user";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { TableOpening } from "../../models/tableOpening";
import { Order } from "../../models/order";
import { ToastController } from 'ionic-angular';
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ShareTablePage } from '../shareTable/shareTable';
import { CloseTablePage } from '../closeTable/closeTable';
import { CartProvider } from '../../providers/cart/cart';
import { ModalGuestsPage } from '../modalGuests/modalGuests';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { OrdersPage } from '../orders/orders';
import * as Enums from '../../providers/enums';
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { ERROR_REDIRECTION_FAILED } from '../../providers/errors';
import { LandingPage } from '../landing/landing';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';

@Component({
  selector: 'page-tableOpeningLanding',
  templateUrl: 'tableOpeningLanding.html'
})
export class TableOpeningLandingPage {
  cart: Cart;
  user: User;
  isEditing = false;
  address: any;
  store: any;
  tableNumber: any;
  host: boolean;
  tableOpened: TableOpening;
  tableOpeningsHost: Array<TableOpening>;
  ordersToPay: Array<Order>;
  tableOpeningFamily: TableOpeningFamily;
  countPreparing: number;
  countsPending: number;
  countTotalOrders: number;
  currentFamilyPeopleCount: number;
  countItems: number = 0;
  storeSubscription: Subscription;
  tableSubscription: Subscription;
  orderSubscription: Subscription;

  constructor(
    public nav: NavController, public navParams: NavParams, public platform: Platform, public menuCtrl: MenuController,
    public orderProvider: OrderProvider, public cartProvider: CartProvider, public userProvider: UserProvider,
    public tableProvider: TableProvider, public events: Events, private swalProvider: SwalProvider,
    public storeProvider: StoreProvider, public toastCtrl: ToastController, public logProvider: LogProvider,
    public loadingProvider: LoadingProvider, public generalProvider: GeneralProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public commonCodeProvider: CommonCodeProvider, public srIntegrationProvider: SRIntegrationProvider
  ) {

    try {
      this.menuCtrl.enable(false);
      this.user = userProvider.getCurrentUser();
      this.host = false;
      this.storeSubscription = this.storeProvider.storesSubject.subscribe(res => {
        try {
          let storeId = this.navParams.get("storeId");
          this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
          if (this.tableOpeningFamily) {
            storeId = this.tableOpeningFamily.storeId;
          }
          let restoExist = res.find(sto => {
            return sto.id == storeId;
          });
          if (restoExist) {
            this.store = restoExist;
          }
        } catch (err) {
          this.swalProvider.showInfo(ERROR_REDIRECTION_FAILED, 'error');
        }
      });
      this.tableSubscription = this.tableProvider.tableOpeningFamilySubject.subscribe(res => {
        try {
          this.tableOpeningFamily = res;
          if (this.tableOpeningFamily) {
            this.tableOpened = this.tableProvider.getCurrentTableOpening();
            if (this.tableOpeningFamily && this.tableOpeningFamily != null && this.tableOpened && this.tableOpened != null) {
              this.tableOpened.orders = this.orderProvider.getOrdersForTable(this.tableOpened.id);
              this.events.publish('dismissJoinTable');
              if (!this.tableOpened.paidByOther && !this.tableOpened.confirmationCash) {
                this.hideLoader();
              };
              this.host = this.tableOpeningFamily.hostUserId == this.tableOpened.userId;
              if (this.host && this.tableOpeningFamily.newUser) {
                this.swalProvider.showInfo('¡Nuevo invitado en tu mesa!', 'info');
                this.tableProvider.updateTableOpeningFamilyNoNewUser();
              }
            }
          } else {
            this.nav.setRoot(LandingPage);
          }
        } catch (err) {
          this.swalProvider.showInfo(ERROR_REDIRECTION_FAILED, 'error');
        }
      });
      this.orderSubscription = this.orderProvider.ordersSubject.subscribe(res => {
        try {
          this.tableOpened.orders = this.orderProvider.getOrdersForTable(this.tableOpened.id);
          if (this.tableOpened && this.tableOpened.orders) {
            this.initializeCountItems();
          }
        } catch (err) {
          this.swalProvider.showInfo(ERROR_REDIRECTION_FAILED, 'error');
        }
      });
    } catch (err) {
      this.swalProvider.showInfo(ERROR_REDIRECTION_FAILED, 'error');
    }
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      }
    })
    this.menuCtrl.enable(false);
  }

  ionViewWillLeve() {
    if (this.storeSubscription) this.storeSubscription.unsubscribe(); this.storeSubscription = null;
    if (this.tableSubscription) this.tableSubscription.unsubscribe(); this.tableSubscription = null;
    if (this.orderSubscription) this.orderSubscription.unsubscribe(); this.orderSubscription = null;
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  shareTableQR() {
    this.nav.push(ShareTablePage, { store: this.store, tableOpeningFamily: this.tableOpeningFamily });
  }

  goToCart() {
    if (this.store == undefined || this.store == null) {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(CartPage, { store: this.store, isTakeAway: false });
  }

  mozo() {
    this.tableProvider.askForWaiter();
    this.storeProvider.updateTableNotification(this.store, this.tableOpeningFamily.tableNumberId);
    this.swalProvider.showInfo('¡Enviarémos un mozo a tu mesa!', 'info');
  }

  editOrder() {
    if (this.store == undefined || this.store == null) {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(CategoriesPage, { store: this.store, isTakeAway: false, tableOpeningFamily: this.tableOpeningFamily });
  }

  viewTableOrders() {
    if (this.store == undefined || this.store == null) {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(OrdersPage, { store: this.store, tableOpening: this.tableOpened });
  }

  seeGuests() {
    this.nav.push(ModalGuestsPage, { tableOpeningFamily: this.tableOpeningFamily });
  }

  async closeTable() {
    this.loadingProvider.present();
    this.countPreparing = 0;
    this.countsPending = 0
    this.countTotalOrders = 0;
    let bookOrders
    if (this.store == undefined || this.store == null) {
      this.store = this.storeProvider.getStoreInUse();
    }
    if (this.tableOpeningFamily.bookingId) {
      await this.orderProvider.getBookingOrders(this.tableOpeningFamily.bookingId).then(res => {
        bookOrders = res;
      })
    }
    this.tableProvider.evaluateCulteryInFamily(this.tableOpeningFamily, this.tableOpened);
    this.orderProvider.getFamilyOrdersQuery(this.tableOpeningFamily.id).then(res => {
      this.tableOpened.orders = this.orderProvider.getOrdersForTable(this.tableOpened.id);
      this.checkIfPendingOrders(this.tableOpened);
      this.hideLoader();
      if (this.countPreparing > 0) {
        this.swalProvider.showConfirm(
          'pagar mesa',
          'btncheckCartOk',
          'volver',
          'btncheckCartCancel',
          '¡Algunos de sus pedidos están siendo preparados aún!',
          'Si continuas los pedidos se \ncancelarán y serán facturados.',
          'warning'
        );
        let btn = document.getElementById("btncheckCartOk");
        btn.addEventListener("click", () => {
          Swal.close();
          if (this.countTotalOrders != 0 && this.countsPending != this.countTotalOrders) {
            this.presentCloseTableQuestionSwal();
          } else {
            this.presentNoConsumptionSwal();
          }
        });
        let btn2 = document.getElementById("btncheckCartCancel");
        btn2.addEventListener("click", () => this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300));
      } else {
        if (this.hasConsumption(bookOrders)) {
          debugger;
          this.presentCloseTableQuestionSwal();
        } else {
          this.presentNoConsumptionSwal();
        }
      }
    });
  }

  hasConsumption(bookOrders) {
    debugger;
    return (this.countTotalOrders && this.countTotalOrders != 0 &&
      this.countsPending != this.countTotalOrders) ||
      (this.tableOpened.artisticCutleryNumber &&
        this.tableOpened.artisticCutleryNumber > 0 &&
        this.tableOpened.culteryPriceAmount &&
        this.tableOpened.culteryPriceAmount > 0 &&
        bookOrders && bookOrders.length > 0 &&
        this.checkIfActiveBookingOrders(bookOrders))

  }


  checkIfActiveBookingOrders(bookOrders) {
    for (let order of bookOrders) {
      if (order.status != Enums.orderStatus.Cancelado) return true;
    }
    return false;
  }

  checkIfPendingOrders(tableOpening: TableOpening) {
    if (tableOpening.orders && tableOpening.orders.length > 0) {
      for (let i = 0; i < tableOpening.orders.length; i++) {
        if (tableOpening.orders[i].status != Enums.orderStatus.Cancelado) {
          if (tableOpening.orders[i].status == Enums.orderStatus.Preparando) {
            this.countPreparing++;
          }
          this.countTotalOrders++;
        }
      }
    }
  }

  presentCloseTableQuestionSwal() {
    this.swalProvider.showConfirm(
      'pagar mesa',
      'closeTableBtn',
      'volver',
      'closeTableCancelBtn',
      '¿Quieres pagar tu mesa?',
      '',
      'question'
    );

    let btn = document.getElementById("closeTableBtn");
    btn.addEventListener("click", () => {
      setTimeout(function() { Swal.close(); }, 300);
      this.nav.push(CloseTableCheckoutPage, { store: this.store, tableOpening: this.tableOpened, tableFamily: this.tableOpeningFamily });
    });
    let btn2 = document.getElementById("closeTableCancelBtn");
    btn2.addEventListener("click", () => this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300));
  }

  presentNoConsumptionSwal() {
    this.swalProvider.showConfirm(
      'pagar mesa',
      'btnNoConsumptionOk',
      'volver',
      'btnNoConsumptionCancel',
      '¿Quieres pagar tu mesa?',
      'No se ha consumido nada, la mesa se cerrará automáticamente.',
      'question'
    );

    let btn = document.getElementById("btnNoConsumptionOk");
    btn.addEventListener("click", () => {
      Swal.close();
      this.closeTableWithOutOrders();
    });
    let btn2 = document.getElementById("btnNoConsumptionCancel");
    btn2.addEventListener("click", () => Swal.close());
  }
  presentCloseTableConfirmation() {
    let toast = this.toastCtrl.create({
      message: "¡La mesa ha sido cerrada!",
      duration: 2000,
      closeButtonText: "X"
    });
    toast.present();
  }

  closeTableWithOutOrders() {
    this.loadingProvider.present();
    this.cartProvider.clearCart();
    this.executeCloseTableTransaction();
  }

  executeCloseTableTransaction() {
    this.tableProvider.transactionCloseTableOpening('', this.tableOpened, this.tableOpened.culteryPrice, this.orderProvider.getFamOrdersMemory()).then(() => {
      this.nav.setRoot(CloseTablePage, { store: this.store, tableOpening: this.tableOpened, consumption: false });
      this.hideLoader();
      this.adminNotificationBadgesProvider.addNotificationTableActivity(this.tableOpeningFamily.storeId);
      this.tableProvider.closedTablePush(this.tableOpened);
      if (this.srIntegrationProvider.isSRStore(this.store)) {
        this.srIntegrationProvider.closeTable(this.store, this.tableOpeningFamily, false);
      }
    }, err => {
      this.hideLoader();
    });
  }

  initializeCountItems() {
    this.countItems = 0;
    if (this.tableOpened.orders) {
      this.tableOpened.orders.forEach(order => {
        if (order.items && order.status != Enums.orderStatus.Cancelado) {
          order.items.forEach(item => {
            this.countItems += item.quantity;
          });
        }
      });
    }
  }

  goToLiveService() {
    this.commonCodeProvider.goToLiveService();
  }
}
