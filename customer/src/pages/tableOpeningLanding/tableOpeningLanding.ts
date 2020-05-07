import { Component } from '@angular/core';
import { NavController, NavParams, Events, MenuController, Platform, ModalController } from 'ionic-angular';
import { HomePage } from "../home/home";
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
import { SendCodePhonePage } from '../verificate-number-phone/verificate-number-phone';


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

  constructor(
    public nav: NavController, private modalCtrl: ModalController, public navParasm: NavParams, public platform: Platform, public menuCtrl: MenuController,
    public orderProvider: OrderProvider, public cartProvider: CartProvider, public userProvider: UserProvider,
    public tableProvider: TableProvider, public events: Events, private swalProvider: SwalProvider,
    public storeProvider: StoreProvider, public toastCtrl: ToastController, public logProvider: LogProvider,
    public loadingProvider: LoadingProvider, public generalProvider: GeneralProvider
  ) {
    this.menuCtrl.enable(false);
    this.tableOpened = this.navParasm.get('tableOpening');
    this.tableOpeningFamily = this.navParasm.get('tableOpeningFamily');
    ;
    this.user = userProvider.getCurrentUser();
    this.host = false;
    userProvider.update(this.user);
    this.loadingProvider.present('Cargando mesa...');

    this.tableOpeningFamily = tableProvider.getCurrentTableOpeningFamily();
    this.hideLoader();
    if (this.tableOpeningFamily && this.tableOpeningFamily != null) {
      this.evaluateTableFamilyAndSubscribeOrders();
    } else {
      this.nav.push(HomePage);
    }
    let subs = this.storeProvider.get(this.tableOpeningFamily.storeId).subscribe(st => {
      subs.unsubscribe();
      this.store = st;
    })
    if (this.tableOpened.confirmationCash) {
      this.nav.push(CloseTableCheckoutPage, { store: this.store, tableOpening: this.tableOpened, tableFamily: this.tableOpeningFamily });
    }
  }
  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {

    })
    this.initializeCountItems();
    this.menuCtrl.enable(false);
  }

  evaluateTableFamilyAndSubscribeOrders() {
    this.tableProvider.getTableFamilyFromId(this.tableProvider.getTfId()).subscribe(tf => {
      if (!tf.closed) {
        this.tableOpeningFamily = tf;
        this.tableOpeningFamily.id = this.tableProvider.getCurrentFamilyOpenedId();
        this.host = this.tableOpeningFamily.hostUserId == this.tableOpened.userId;
        if (this.host && this.tableOpeningFamily.newUser) {
          this.tableOpeningFamily.newUser = false;
          this.tableProvider.updateTableOpeningFamilyNoNewUser();
          this.swalProvider.showInfo('¡Nuevo invitado en tu mesa!', 'info');
        }
      }
    });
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
    this.tableProvider.askForWaiter(this.tableOpeningFamily);
    this.storeProvider.updateTableNotification(this.store, this.tableOpeningFamily.tableNumberId);
    this.swalProvider.showInfo('¡Enviarémos un mozo a tu mesa!', 'info');
  }

  editOrder(store) {

    if (this.store == undefined || this.store == null) {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(CategoriesPage, { store: this.store, isTakeAway: false, tableOpeningFamily: this.tableOpeningFamily });
  }

  viewTableOrders() {
    if (this.store == undefined || this.store == null) {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(OrdersPage, { tableOpening: this.tableOpened });
  }

  seeGuests() {
    this.nav.push(ModalGuestsPage, { tableOpeningFamily: this.tableOpeningFamily });
  }

  closeTable() {
    this.countPreparing = 0;
    this.countsPending = 0
    this.countTotalOrders = 0;
    if (this.store == undefined || this.store == null) {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.tableProvider.getCurrentTableOpeningByIdQuery(this.tableProvider.getCurrentTableOpening().id).then(r => {
      let to: any = r;
      this.tableOpened = to;
      this.checkIfPendingOrders(this.tableOpened).then(res => {
        if (this.countPreparing > 0) {
          this.swalProvider.showConfirm(
            'cerrar mesa',
            'btncheckCartOk',
            'volver',
            'btncheckCartCancel',
            '¡Algunos de sus pedidos están siendo preparados aún!',
            'Si continuas los pedidos se cancelarán y seran facturados.',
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
          btn2.addEventListener("click", () => setTimeout(function(){ Swal.close(); }, 300));
        } else {
          if (this.countTotalOrders && this.countTotalOrders != 0 && this.countsPending != this.countTotalOrders) {
            this.presentCloseTableQuestionSwal();
          } else {
            this.presentNoConsumptionSwal();
          }
        }
      })
    })
  }

  checkIfPendingOrders(tableOpening: TableOpening) {
    tableOpening.orders = [];
    return new Promise<any>((resolve, reject) => {
      this.orderProvider.getOrdersForTable(this.tableProvider.getCurrentTableOpening()).then((to) => {
        tableOpening = to;
        if (tableOpening.orders && tableOpening.orders.length > 0) {
          for (let i = 0; i < tableOpening.orders.length; i++) {
            if (tableOpening.orders[i].status != Enums.orderStatus.Cancelado) {
              if (tableOpening.orders[i].status == Enums.orderStatus.Preparando) {
                this.countPreparing++;
              }
              this.countTotalOrders++;
            }
            if (i == tableOpening.orders.length - 1) {
              resolve();
            }
          }
        } else {
          resolve();
        }
      });
    });
  }

  presentCloseTableQuestionSwal() {
    this.swalProvider.showConfirm(
      'cerrar mesa',
      'closeTableBtn',
      'volver',
      'closeTableCancelBtn',
      '¿Seguro de cerrar tu mesa?',
      '',
      'question'
    );

    let btn = document.getElementById("closeTableBtn");
    btn.addEventListener("click", () => {
      let userv = this.userProvider.getCurrentUser();
      if (userv.phoneVerified != true) {
        let modal = this.modalCtrl.create(SendCodePhonePage, null, { enableBackdropDismiss: false, showBackdrop: true });
        modal.present();
      }
      setTimeout(function(){ Swal.close(); }, 300);
      this.nav.push(CloseTableCheckoutPage, { store: this.store, tableOpening: this.tableOpened, tableFamily: this.tableOpeningFamily });
    });
    let btn2 = document.getElementById("closeTableCancelBtn");
    btn2.addEventListener("click", () => setTimeout(function(){ Swal.close(); }, 300));
  }

  presentNoConsumptionSwal() {
    this.swalProvider.showConfirm(
      'cerrar mesa',
      'btnNoConsumptionOk',
      'volver',
      'btnNoConsumptionCancel',
      '¿Seguro de cerrar tu mesa?',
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
    let userv = this.userProvider.getCurrentUser();
    if (userv.phoneVerified != true || userv.phoneVerified == null) {
      let modal = this.modalCtrl.create(SendCodePhonePage, null, { enableBackdropDismiss: false, showBackdrop: true });
      modal.present();
    }
    this.user.currentFamilyOpened = "";
    this.userProvider.updateTableOpened(this.user)
      .then(() => {
        this.cartProvider.clearCart();
      })
      .then(() => {
        this.tableProvider.closeTableOpening(this.tableOpened, this.store);
      })
      .then(() => {
        this.nav.push(CloseTablePage, { store: this.store, tableOpening: null, consumption: false });
      })
      .catch((err) => {
        this.generalProvider.getServerIncremental().then(time => {
          let errors = {
            error: err,
            date: time,
            userId: this.user.email,
            page: "TableOpeningLandingPage",
            function: "closeTableWithoutOrders L325",
            module: "mobileApp"
          }
          this.logProvider.addError(
            errors
          )
          this.logProvider.logErrors(errors);
          this.logProvider.sendErrorViaEmail(errors);
        });
      });
  }

  initializeCountItems() {
    this.tableOpened.orders = [];
    this.countItems = 0;
    this.orderProvider.getOrdersForTable(this.tableProvider.getCurrentTableOpening()).then(() => {
      if (this.tableOpened.orders) {
        this.tableOpened.orders.forEach(order => {
          if (order.items && order.status != Enums.orderStatus.Cancelado) {
            order.items.forEach(item => {
              this.countItems += item.quantity;
            });
          }
        });
      }
    });
  }
}
