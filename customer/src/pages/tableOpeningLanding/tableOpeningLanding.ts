import { Component } from '@angular/core';
import { NavController, NavParams, Events, LoadingController, MenuController, Platform } from 'ionic-angular';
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
import { ErrorLog } from '../../models/ErrorLog';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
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
  loading: any;
  countItems: number = 0;

  constructor(public nav: NavController, public navParasm: NavParams,
    public orderProvider: OrderProvider, public cartProvider: CartProvider, public userProvider: UserProvider,
    public tableProvider: TableProvider, public events: Events,
    public storeProvider: StoreProvider, public toastCtrl: ToastController,
    public logProvider: LogProvider, public loadingCtrl: LoadingController, public menuCtrl: MenuController,
    public platform: Platform, public generalProvider: GeneralProvider) {


    this.menuCtrl.enable(false);
    this.tableOpened = this.navParasm.get('tableOpening');
    this.tableOpeningFamily = this.navParasm.get('tableOpeningFamily');
    ;
    this.user = userProvider.getCurrentUser();
    this.host = false;
    userProvider.update(this.user);
    if (!this.loading) {
      this.loading = this.loadingCtrl.create({
        content: 'Cargando Mesa...'
      });
    }
    this.loading.present();

    this.tableOpeningFamily = tableProvider.getCurrentTableOpeningFamily();
    if (this.loading != null) {
      this.loading.dismiss();
      this.loading = null;
    }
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
          Swal({
            title: '¡Nuevo invitado en tu mesa!',
            type: 'info',
            showCloseButton: true,
            focusConfirm: false,
            confirmButtonText: 'OK',
            confirmButtonColor: '#f14c13',
          });
        }
      }
    });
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
    this.platform.registerBackButtonAction(() => {
      Swal.close(() => {
        this.platform.registerBackButtonAction(() => { })
      })
    })
    Swal({
      title: 'Solicitud de Mozo',
      type: 'info',
      html: "¡Enviarémos un mozo a tu mesa!",
      showCloseButton: true,
      focusConfirm: false,
      confirmButtonText: 'OK',
      confirmButtonColor: '#f14c13',
    });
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
    this.tableProvider.getCurrentTableOpeningById(this.tableOpened.id).take(1).subscribe(to => {
      to.id = this.tableOpened.id
      this.tableOpened = to;
      this.checkIfPendingOrders(this.tableOpened).then(res => {
        if (this.countPreparing > 0) {
          Swal({
            type: 'warning',
            title: 'Algunos de sus pedidos están siendo preparados aún!',
            html: 'Si continua se cancelarán y se les serán cobrados de todas formas' +
              '<br><br><div class="swalButtonContainer"><button id="btncheckCartCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
              '<button id="btncheckCartOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar' + '</button><br></div>',
            showCancelButton: false,
            showConfirmButton: false
          });
          let btn = document.getElementById("btncheckCartOk");
          btn.addEventListener("click", (e: Event) => {
            Swal.close();
            if (this.countTotalOrders != 0 && this.countsPending != this.countTotalOrders) {
              this.presentCloseTableQuestionSwal();
            } else {
              this.presentNoConsumptionSwal();
            }
          });
          let btn2 = document.getElementById("btncheckCartCancel");
          btn2.addEventListener("click", (e: Event) => {
            Swal.close();
          });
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
      this.orderProvider.getOrdersForTable(tableOpening).then((to) => {
        tableOpening = to;
        if (tableOpening.orders && tableOpening.orders.length > 0) {
          for (let i = 0; i < tableOpening.orders.length; i++) {
            if (tableOpening.orders[i].status != Enums.orderStatus.Cancelado) {
              if (tableOpening.orders[i].status == Enums.orderStatus.Preparando) {
                this.countPreparing++;
              }
              if (tableOpening.orders[i].status == Enums.orderStatus.Pendiente) {
                this.countsPending++;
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
    this.platform.registerBackButtonAction(() => {
      Swal.close(() => {
        this.platform.registerBackButtonAction(() => { })
      })
    })
    Swal({
      type: 'question',
      title: 'Cierre de Mesa',
      html: '¿Seguro de cerrar tu mesa?',
      showCancelButton: true,
      showConfirmButton: true,
      reverseButtons: true,
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13',
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Cerrar Mesa',
    }).then((result) => {
      if (result.value) {
        this.nav.push(CloseTableCheckoutPage, { store: this.store, tableOpening: this.tableOpened, tableFamily: this.tableOpeningFamily });
      }
    });
  }

  presentNoConsumptionSwal() {
    this.platform.registerBackButtonAction(() => {
      Swal.close(() => {
        this.platform.registerBackButtonAction(() => { })
      });
    })
    Swal({
      type: 'question',
      title: 'Cierre de Mesa',
      html: 'No se ha consumido nada, la mesa se cerrará automaticamente ' +
        '<br><br><div class="swalButtonContainer"><button id="btnNoConsumptionCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnNoConsumptionOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Cerrar Mesa' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false
    });

    let btn = document.getElementById("btnNoConsumptionOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      this.closeTableWithOutOrders();
    });
    let btn2 = document.getElementById("btnNoConsumptionCancel");
    btn2.addEventListener("click", (e: Event) => Swal.close());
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
    this.user.currentFamilyOpened = "";
    this.userProvider.updateTableOpened(this.user)
      .then(() => {
        this.cartProvider.clearCart();
      })
      .then(() => {
        this.tableProvider.closeTableOpening(this.tableOpened, this.store);
      })
      .then(() => {
        this.presentCloseTableConfirmation();
        this.nav.push(CloseTablePage, { store: this.store, tableOpening: null, consumption: false }).then(a => {
          const load = this.loadingCtrl.create({
            duration: 1000,
            content: 'Cargando...'
          })
          load.present();
        })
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
    this.orderProvider.getOrdersForTable(this.tableOpened).then(res => {
      var aux = this.tableOpened.orders;
      if (aux) {
        aux.forEach(order => {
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
