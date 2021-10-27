import { PaymentOrderType, PaymentType } from './../../providers/enums';
import { Store, PAYMENT_PROVIDER } from './../../models/store';
import { PaymentProvider } from './../../providers/payment/payment';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, ModalController, Platform, Select } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { ToastController } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { MoroseDebt } from '../../models/moroseDebt';
import { StoreProvider } from '../../providers/store/store';
import { OrderProvider } from '../../providers/order/order';
import { LogProvider } from '../../providers/log/log';
import { Order } from '../../models/order';
import * as Enums from '../../providers/enums';
import { ErrorLog } from '../../models/ErrorLog';
import { SwalProvider } from '../../providers/swal/swal';
import { Card } from '../../models/card';
import { Subscription } from 'rxjs';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { Bookings } from '../../models/bookings';
import { BookingProvider } from '../../providers/booking/booking';
import { LandingPage } from '../landing/landing';
import { SettingsProvider } from '../../providers/settings/settings';
import { Discount } from '../../providers/API/model/PaymentForEmail';
import { DEBT_SWAL_TEXT, DEBT_SWAL_TITLE } from '../../providers/messages';
import { ERROR_CARD_REMOVAL } from '../../providers/errors';
import { PaymentResultPage } from '../paymentResult/paymentResult';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { PricesProvider } from '../../providers/prices/prices';


@Component({
  selector: 'page-pageDebtCheckout.html',
  templateUrl: 'pageDebtCheckout.html'
})
export class PageDebtCheckoutPage {
  get paymentProviderEnum() { return PAYMENT_PROVIDER; }
  get paymentMethod() { return PaymentType; }
  @ViewChild('selectPayMethod') select: Select;
  isEditing = false;
  address: any;
  store: Store;
  user: User;
  tableOpening: TableOpening;
  tableFamily: TableOpeningFamily;
  ordersTaken: Array<Order>;
  totalToPay: number = 0;

  payMethod: Enums.PaymentType;
  payMethods = Enums.PaymentType;
  booking: Bookings;
  moroseDebt: MoroseDebt;
  bookingDebt: any;
  totalDebt: number;
  debt: boolean;
  cards: Card[] = [];
  selectedCard: Card;

  storeSubscription: Subscription;
  tableSubscription: Subscription;
  orderSubscription: Subscription;
  subscribeAllOrders: Subscription;

  showCards: boolean;
  disableBackButton: boolean = false;
  hideDetail: boolean = true;

  fingerPrintSessionId: string;
  notificationSubscription: Subscription;
  prevOrders: Array<Order>;
  allOtherOrders: Array<Order>;
  surcharge: number;
  surchargeEnabled: boolean;
  discounts: Discount[];
  loadingDiscounts: boolean;

  constructor(public nav: NavController, public navParasm: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public cartProvider: CartProvider, public toastCtrl: ToastController,
    public modalCtrl: ModalController, public orderProvider: OrderProvider,
    private storeProvider: StoreProvider, private swalProvider: SwalProvider,
    public logProvider: LogProvider, private platform: Platform,
    private paymentProvider: PaymentProvider, private loadingProvider: LoadingProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public commonCodeProvider: CommonCodeProvider, public bookingProvider: BookingProvider,
    private settingsProvider: SettingsProvider, private analyticsProvider: AnalyticsProvider,
    public priceServ: PricesProvider
  ) {
    this.surchargeEnabled = this.settingsProvider.getSurchargeEnabled();
    this.surcharge = this.settingsProvider.getSurcharge();
  }

  ionViewWillEnter() {
    this.loadingProvider.present();
    this.moroseDebt = this.navParasm.get('morose');
    let bookDebtArray = this.navParasm.get('bookDebt');
    let storeId;
    this.store = this.navParasm.get('store');
    if (this.store) {
      storeId = this.store.id;
    } else if (this.moroseDebt) {
      storeId = this.moroseDebt.tableOp.storeId;
    }
    this.user = this.userProvider.getCurrentUser();
    this.debt = this.moroseDebt || bookDebtArray;
    if (this.moroseDebt) {
      this.tableOpening = this.moroseDebt.tableOp;
      this.totalToPay = this.tableOpening.totalToPay * (1 + (this.moroseDebt.overCharge / 100));
      if (this.store && this.store.cutlery && this.store.culteryPrice > 0) {
        this.tableFamily.culteryPricePerHead = Number(this.store.culteryPrice);
      }
      this.calculateTotalToPay();
      this.hideLoader();
      this.debtSwal();
    }
    this.storeSubscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == storeId;
      })
      if (restoExist && !restoExist.isEditing) {
        this.store = restoExist;
        if (restoExist.cutlery) {
          this.tableFamily.culteryPricePerHead = restoExist.culteryPrice;
        }
        this.calculateTotalToPay();
        this.loadingProvider.dismiss();
        this.showCards = this.store != null && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY;
        this.getCards()
      }
    });

    this.platform.registerBackButtonAction(() => {
      if (!this.disableBackButton) {
        if (this.nav.canGoBack()) {
          this.nav.pop();
        }
      }
    });

  }

  getStoreNames() {
    for (let d of this.bookingDebt) {
      this.storeProvider.get(d.storeId).take(1).subscribe(sto => {
        d.storeName = sto.name;
      });
    }
  }

  payAmount() {
    return this.store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO ?
      this.totalToPay + this.surcharge
      : this.totalToPay;
  }

  totalDiscounts(): number {
    let totalDiscounts = 0.0
    if (this.discounts) {
      for (const discount of this.discounts) {
        totalDiscounts += discount.Amount;
      }
    }
    return totalDiscounts;
  }

  closeTableAndGoHome(paymentId) {
    this.executeCloseTableTransaction(paymentId)
  }

  
  executeCloseTableTransaction(paymentId) {
    this.orderProvider.getAllFamilyOrdersQuery(this.tableFamily.id).then(res => {
      let orders: any = res;
      this.orderProvider.batchSendPendingToServed(this.tableOpening.orders);
      this.tableProvider.transactionCloseTableOpening(paymentId, this.tableOpening, orders)
        .then(() => {
          this.paymentProvider.add({
            user: this.user, 
            tableOpening: this.tableOpening, 
            tableOpeningFamily: this.tableFamily, 
            paymentId: paymentId
          });
          this.adminNotificationBadgesProvider.addNotificationTableActivity(this.tableFamily.storeId);
        })
        .then(() => {
          this.nav.setRoot(PaymentResultPage, {
            paymentAccepted: true,
            cash: false,
            store: this.store,
          });
          this.tableProvider.closedTablePush(this.tableOpening, false, paymentId);          
          this.hideLoader();
        })
        .catch((e) => {
          this.analyticsProvider.logButtonClicked('err_closeTableDebtCheckout', 'PAGE_DEBT_CHECKOUT');
          const error: ErrorLog = {
            error: JSON.stringify(e),
            userId: this.user.email,
            page: "CloseTableCheckoutPage",
            function: "closeTableAndGoHome L186",
            module: "mobileApp"
          }
          this.hideLoader();
          this.logProvider.addError(error)
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
        });
    })
  }

  toggleDetail() {
    this.hideDetail = !this.hideDetail;
  }

  validateCards() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      this.swalAddCard();
      return false;
    }
    if (this.payMethod == PaymentType.TARJETA && this.store
      && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY && !this.selectedCard) {
      this.swalProvider.showInfo('Seleccione una tarjeta por favor.', 'error');
      return false;
    }
    return true;
  }

  backToStart() {
    this.nav.push(HomePage);
  }

  presentPaymentConfirmation() {
    let toast = this.toastCtrl.create({
      message: "Tu pago ha sido confirmado!",
      duration: 2000,
      closeButtonText: "X"
    });
    toast.present();
  }


  async calculateTotalToPay() {
    if (this.tableFamily && (!this.tableFamily.bookingId || (this.tableFamily.bookingId && this.booking))) {
      let nonCanceledOrders = this.tableOpening.orders.filter(ord => {
        return ord.status != Enums.orderStatus.Cancelado;
      }).length
      if (nonCanceledOrders > 0) {
        await this.tableProvider.calculateTableTotal({
          tableFamily: this.tableFamily,
          tableOpening: this.tableOpening,
          store: this.store,
          payMethod: this.payMethod, 
          selectedCard: this.selectedCard
        });
        this.totalToPay = this.tableOpening.totalPaidByClient;
      } else {
        this.totalToPay = 0;
      }
    }
  }

  ionViewDidLoad() {
    let selectTable = document.getElementById('selectPayMethod') as HTMLSelectElement;
    if (selectTable) {
      selectTable.addEventListener('click', (ev) => {
        this.platform.registerBackButtonAction(() => {
          this.select.close();
        });
      });
    }
  }

  payDebt() {
    if (!this.validateCards())
      return false;
    this.loadingProvider.present();
    if (this.checkPaymentMethod() && this.payMethod == Enums.PaymentType.TARJETA) {
      const modal = this.paymentProvider.getPaymentModal({
        amount: this.payAmount(),
        type: PaymentOrderType.DEUDA,
        entityId: this.user.debt.tableOp.id,
        store: { id: this.user.debt.tableOp.storeId },
        fingerPrint: this.fingerPrintSessionId,
        card: this.selectedCard
      }, () => {
        this.solveDebt();
      }, () => {        
        this.hideLoader();
        this.showPaymentError();
      });
      modal.present();
    }
  }

  solveDebt() {
    this.userProvider.solveDebt(this.user);
    this.swalDebtCleared();    
    this.hideLoader();
    this.nav.setRoot(LandingPage);
  }

  checkPaymentMethod() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      this.hideLoader();
      this.swalAddCard();
      return false;
    }
    if (this.payMethod == undefined) {
      this.hideLoader();
      this.swalSelectPaymentMethod();
      this.hideLoader();
      return false;
    }
    return true;
  }

  async debtSwal() {
    const swal = await this.swalProvider.showGeneric({
      title: `Pago pendiente`,
      lines: [DEBT_SWAL_TITLE, DEBT_SWAL_TEXT],
      type: 'warning',
      options: {
        'showCancelButton': true,
        'confirmButtonText': 'atención al usuario',
        'cancelButtonText': 'volver'
      }
    });
    if (swal.value) this.goToLiveService();
  }

  goToLiveService() {
    this.commonCodeProvider.goToLiveService(this.user);
  }

  ionViewDidLeave() {
    if (this.storeSubscription) this.storeSubscription.unsubscribe(); this.storeSubscription = null;
    if (this.tableSubscription) this.tableSubscription.unsubscribe(); this.tableSubscription = null;
    if (this.orderSubscription) this.orderSubscription.unsubscribe(); this.orderSubscription = null;
    if (this.subscribeAllOrders) this.subscribeAllOrders.unsubscribe();
    if (this.notificationSubscription) this.notificationSubscription.unsubscribe(); this.notificationSubscription = null;
    this.hideLoader();
  }

  hideLoader() {
    if (!this.tableOpening.paidByOther && (!this.tableOpening.confirmationCash || !(this.tableOpening.confirmationCash && !this.tableOpening.cashPaymentConfirmed))) {
      this.loadingProvider.dismiss()
    };
  }

  async getCards() {
      this.cards = await this.paymentProvider.getCards(this.store);
  }

  async deleteCard() {
    try {
      await this.paymentProvider.deleteCardConfirm(this.selectedCard, this.store);
      this.cards=this.cards.filter((item)=>{
        if(item.Id != this.selectedCard.Id){
          return item;
        }
      });   
    } catch(e) {
      this.analyticsProvider.logButtonClicked('err_deleteCardDebtCheckout', 'PAGE_DEBT_CHECKOUT');
      this.swalProvider.showInfo(ERROR_CARD_REMOVAL, 'error');
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "PageDebtCheckoutPage",
        function: "deleteCard L95",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
    this.hideLoader();
  }

  showPaymentError() {
    this.loadingProvider.dismiss();
    this.modalCtrl
      .create(PaymentResultPage, {
        paymentAccepted: false,
        cash: this.payMethod !== this.payMethods.TARJETA,
        store: this.store,
      })
      .present({ animate: false });
  }

  swalAddCard() {
    this.swalProvider.showInfo('Para continuar con el pago debe agregar una tarjeta', 'error');
  }
  swalSelectPaymentMethod() {
    this.swalProvider.showInfo('Seleccione método de pago por favor', 'error');
  }
  swalDebtCleared() {
    this.swalProvider.showInfo('Su deuda ha sido saldada', 'success');
  }

  joinOptions(options) {
    return options.map(option => option.name).join(", ");
  }

  addCard() {
    const modal = this.paymentProvider.getAddCardModal(this.store);
    modal.onDidDismiss(()=> {
        this.getCards();
        this.selectedCard = undefined;
    });
    modal.present();
  }

  selectCreditCard() {
    this.payMethod = PaymentType.TARJETA;
    this.discounts = [];
    this.loadingDiscounts = true;
    this.paymentProvider.getDiscounts(this.tableOpening.totalToPay, this.selectedCard.FirstSixDigits, this.store.id).then(discounts => {
      this.discounts = discounts;
      this.loadingDiscounts = false;
    }).catch(() => {
      this.analyticsProvider.logButtonClicked('err_getDiscountsDebtCheckout', 'PAGE_DEBT_CHECKOUT');
      this.loadingDiscounts = false;
    });
  }



}
