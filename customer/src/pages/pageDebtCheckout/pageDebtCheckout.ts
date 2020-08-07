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
import { CloseTablePage } from '../closeTable/closeTable';
import { TableOpening } from "../../models/tableOpening";
import { ToastController } from 'ionic-angular';
import Swal from 'sweetalert2'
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
  cards: Card[];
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
    private storeProvider: StoreProvider, private loading: LoadingProvider, private swalProvider: SwalProvider,
    public logProvider: LogProvider, private platform: Platform,
    private paymentProvider: PaymentProvider, private loadingProvider: LoadingProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public commonCodeProvider: CommonCodeProvider, public bookingProvider: BookingProvider,
    private settingsProvider: SettingsProvider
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
        this.tableOpening.culteryPrice = Number(this.store.culteryPrice);
      }
      this.calculateTotalToPay();
      this.dismiss();
      this.debtSwal();
    }

    this.storeSubscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == storeId;
      })
      if (restoExist && !restoExist.isEditing) {
        this.store = restoExist;
        if (restoExist.cutlery) {
          this.tableOpening.culteryPrice = restoExist.culteryPrice;
        }
        this.calculateTotalToPay();
        this.showCards = this.store != null && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY;
        this.paymentProvider.getCards(this.store).then(cards => { this.cards = cards; });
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
      this.tableOpening.totalToPay + this.tableOpening.propina + this.surcharge
      : this.tableOpening.totalToPay + this.tableOpening.propina;
  }

  payWithCash(isPOS?: boolean) {
    this.disableBackButton = true;
    this.tableProvider.transactionConfirmationCash(this.tableOpening, this.tableOpening.culteryPrice, isPOS, this.booking).then(suc => {
      this.commonCodeProvider.buttonClickedFalse();
    });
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

  payWithCreditCard() {
    const modal = this.paymentProvider.getPaymentModal({
      amount: this.payAmount(),
      type: PaymentOrderType.TABLE_OPENING,
      entityId: this.tableOpening.id,
      store: this.store,
      card: this.selectedCard,
      service: 0,
      fingerPrint: this.fingerPrintSessionId
    }, paymentId => {
      this.commonCodeProvider.buttonClickedFalse();
      this.swalPaymentApproved();
      this.closeTableAndGoHome(paymentId);
    }, () => {
      this.commonCodeProvider.buttonClickedFalse();
      this.dismiss();
      this.swalPaymentDeclined();
    });
    modal.present();
  }

  closeTableAndGoHome(paymentId) {
    let closed = this.tableProvider.evaluateIfClose(this.tableFamily, this.tableOpening.userId);
    this.executeCloseTableTransaction(closed, paymentId)
  }

  executeCloseTableTransaction(closed, paymentId) {
    this.orderProvider.batchSendPendingToServed(this.tableOpening.orders);
    this.tableProvider.transactionCloseTableOpening(closed, paymentId, this.tableOpening, this.tableOpening.culteryPrice)
      .then(() => {
        this.paymentProvider.add(this.user, this.tableOpening, null, null, paymentId);
        this.adminNotificationBadgesProvider.addNotificationTableActivity(this.tableFamily.storeId);
      })
      .then(() => {
        this.nav.setRoot(CloseTablePage, { store: this.store, tableOpening: this.tableOpening });
        this.tableProvider.closedTablePush(this.tableOpening);
        this.hideLoader();
        this.dismiss();
      })
      .catch((e) => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CloseTableCheckoutPage",
          function: "closeTableAndGoHome L186",
          module: "mobileApp"
        }
        this.dismiss();
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
        this.hideLoader();
      });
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

  closeTable() {
    this.commonCodeProvider.clickButtonCall(() => {
      if (!this.validateCards())
        return false;

      if (this.payMethod == undefined) {
        this.swalSelectPaymentMethod();
        this.hideLoader();
        this.commonCodeProvider.buttonClickedFalse();
        return false;
      }
      this.cartProvider.clearCart();

      if (this.store) {
        this.tableOpening.storeLogoImage = this.store.logoImage;
      }
      this.calculateTotalToPay();
      if (this.payMethod == Enums.PaymentType.TARJETA) {
        this.tableOpening.payMethod = this.payMethod.toString();
        this.payWithCreditCard();
      }
    })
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


  calculateTotalToPay() {
    if (this.tableFamily && (!this.tableFamily.bookingId || (this.tableFamily.bookingId && this.booking))) {
      let nonCanceledOrders = this.tableOpening.orders.filter(ord => {
        return ord.status != Enums.orderStatus.Cancelado;
      }).length
      if (this.store && this.store.cutlery && this.store.culteryPrice > 0) {
        this.tableOpening.culteryPrice = Number(this.store.culteryPrice);
      }
      if (nonCanceledOrders > 0) {
        this.totalToPay = this.tableProvider.calculateTotalToPay(this.tableOpening, this.tableOpening.culteryPrice, this.booking);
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
        amount: this.totalToPay,
        type: PaymentOrderType.DEUDA,
        entityId: this.user.debt.tableOp.id,
        store: { id: this.user.debt.tableOp.storeId },
        fingerPrint: this.fingerPrintSessionId,
        card: this.selectedCard
      }, paymentId => {
        this.swalPaymentApproved();
        this.solveDebt();
      }, () => {
        this.dismiss();
        this.hideLoader();
        this.swalPaymentDeclined();
      });
      modal.present();
    }
  }

  solveDebt() {
    this.userProvider.solveDebt(this.user);
    this.swalDebtCleared();
    this.hideLoader();
    this.dismiss();
    this.nav.setRoot(LandingPage);
  }

  checkPaymentMethod() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      this.dismiss();
      this.swalAddCard();
      return false;
    }
    if (this.payMethod == undefined) {
      this.dismiss();
      this.swalSelectPaymentMethod();
      this.hideLoader();
      return false;
    }
    return true;
  }

  debtSwal() {
    let text = "<p>El sistema detectó que no confirmó un pago previo.</p><p>Para seguir usando la aplicación por favor salde su deuda.</p>";
    if (this.bookingDebt) {
      text = "El sistema detectó que no asistió a una reserva programada, por lo que se ha generado la multa correspondiente."
    }
    this.swalProvider.showConfirm(
      'atención al usuario',
      'btnGiveAssistance',
      'volver',
      'btnGiveOptionsBack',
      'Pago pendiente',
      text,
      'warning'
    );

    let btn = document.getElementById("btnGiveOptionsBack");
    btn.addEventListener("click", () => { Swal.close(); });

    let btn2 = document.getElementById("btnGiveAssistance");
    btn2.addEventListener("click", () => {
      this.goToLiveService()
      Swal.close();
    });

  }

  goToLiveService() {
    this.loading.present('Cargando Servicio de Soporte');
    let conversationObject = {
      appId: '27273abc08727d1ac5850d038f4d6599e',
      isUnique: true,
      withPreChat: true,
    };
    kommunicate.conversationBuilder(conversationObject, (response) => {
      console.log('Success Responde:', response);
    }, (response) => {
      console.log('Failure Response', response);
    });
    this.loading.dismiss();
  }

  ionViewDidLeave() {
    if (this.storeSubscription) this.storeSubscription.unsubscribe(); this.storeSubscription = null;
    if (this.tableSubscription) this.tableSubscription.unsubscribe(); this.tableSubscription = null;
    if (this.orderSubscription) this.orderSubscription.unsubscribe(); this.orderSubscription = null;
    if (this.subscribeAllOrders) this.subscribeAllOrders.unsubscribe();
    this.orderProvider.unsubscribeFamilyOrders();
    if (this.notificationSubscription) this.notificationSubscription.unsubscribe(); this.notificationSubscription = null;
    this.hideLoader();
  }

  hideLoader() {
    if (!this.tableOpening.paidByOther && (!this.tableOpening.confirmationCash || !(this.tableOpening.confirmationCash && !this.tableOpening.cashPaymentConfirmed))) {
      this.loadingProvider.dismiss()
    };
  }

  deleteCard() {
    const cardNumber = this.selectedCard.FirstSixDigits + '********' + this.selectedCard.LastFourDigits;

    this.swalProvider.showConfirm(
      'eliminar tarjeta',
      'btnDeleteCardOk',
      'volver',
      'btnDeleteCardCancel',
      '¿Seguro de eliminar la tarjeta ' + cardNumber + '?',
      '',
      'warning'
    );

    let btn = document.getElementById("btnDeleteCardOk");
    btn.addEventListener("click", () => {
      Swal.close();
      this.loadingProvider.present('Borrando...');
      this.paymentProvider.deleteCard(this.selectedCard, this.store).then(cards => {
        this.cards = cards;
        this.dismiss();
      }).catch(e => {
        this.swalProvider.showInfo(
          'Ocurrió un error al borrar la tarjeta por favor, inténtelo nuevamente.',
          'error'
        );
        this.dismiss();
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CardsPage",
          function: "deleteCard L94",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
    let btn2 = document.getElementById("btnDeleteCardCancel");
    btn2.addEventListener("click", () => {
      Swal.close();
    });
  }

  swalPaymentDeclined() {
    this.swalProvider.showInfo('No se ha podido realizar el pago', 'error');
  }
  swalPaymentApproved() {
    this.swalProvider.showInfo('¡Tu pago ha sido confirmado!', 'success', 2000, false);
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
    modal.onDidDismiss(data => {
      if (data && data.cards) {
        this.cards = data.cards;
        this.selectedCard = undefined;
      }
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
      this.loadingDiscounts = false;
    });
  }

  dismiss() {
    this.hideLoader();
  }
}
declare var kommunicate: any;
