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
import { OfferPage } from "../offer/offer";
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { MoroseDebt } from '../../models/moroseDebt';
import { StoreProvider } from '../../providers/store/store';
import { OrderProvider } from '../../providers/order/order';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { RUT_LENGTH } from "../../providers/constants";
import { Order } from '../../models/order';
import * as Enums from '../../providers/enums';
import { ErrorLog } from '../../models/ErrorLog';
import { SwalProvider } from '../../providers/swal/swal';
import { Card } from '../../models/card';
import { Subscription } from 'rxjs';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';


@Component({
  selector: 'page-closeTableCheckout',
  templateUrl: 'closeTableCheckout.html'
})
export class CloseTableCheckoutPage {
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
  host: boolean;
  totalToPay = 0;
  hideDetail: boolean = true;
  hideRUT: boolean = true;
  hideTip: boolean = true;
  payMethod: Enums.PaymentType;
  payMethods = Enums.PaymentType;
  tiposPropina = Enums.tipType;
  propina: any = 0;
  propinaCustom: any = '';
  tipoPropina: Enums.tipType = Enums.tipType.PERCENT;
  propinaCalcuada: number = 0;
  totalToPayWithPropina = 0;
  promotionalCode: any;
  discountAmmount: number = 0;
  rut: string;
  culteryPrice: number = 0;
  moroseDebt: MoroseDebt;
  bookingDebt: any;
  totalDebt: number;
  debt: boolean;
  cards: Card[];
  selectedCard: Card;
  showTip: boolean;
  storeSubscription: Subscription;
  tableSubscription: Subscription;
  orderSubscription: Subscription;
  showCards: boolean;
  disableBackButton: boolean = false;
  fingerPrintSessionId : string;

  constructor(public nav: NavController, public navParasm: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public cartProvider: CartProvider, public toastCtrl: ToastController,
    public modalCtrl: ModalController, public orderProvider: OrderProvider,
    private storeProvider: StoreProvider, private loading: LoadingProvider, private swalProvider: SwalProvider,
    public generalProvider: GeneralProvider, public logProvider: LogProvider, private platform: Platform,
    private paymentProvider: PaymentProvider, private loadingProvider: LoadingProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider
  ) {
    platform.registerBackButtonAction(() => {
      if (!this.disableBackButton) {
        nav.pop();
      }
    });
    this.moroseDebt = this.navParasm.get('morose');
    let bookDebtArray = this.navParasm.get('bookDebt');


    this.user = userProvider.getCurrentUser();
    // this.tableFamily = this.navParasm.get('tableFamily');
    // this.tableOpening = this.tableProvider.getTableOpeningFromFamily(this.tableFamily, this.user.id);
    this.debt = this.moroseDebt || bookDebtArray;
    if (this.moroseDebt) {
      this.tableOpening = this.moroseDebt.tableOp;
      this.calculateTotalToPay();
      this.debtSwal();
    } else if (!this.moroseDebt && bookDebtArray) {
      this.totalDebt = 0;
      this.groupBookingDebtArrayByStore(bookDebtArray);
      this.getStoreNames();
      this.debtSwal();
    } else {
      this.propina = 10;
      this.tableSubscription = this.tableProvider.tableOpeningFamilySubject.subscribe(res => {
        this.tableFamily = res;
        this.tableOpening = this.tableProvider.getCurrentTableOpening();
        this.rut = "";
        if (this.store && this.store.culteryPrice && this.store.culteryPrice > 0) {
          this.culteryPrice = Number(this.store.culteryPrice);
          // this.tableOpening.culteryPricePerHead = this.culteryPrice;
        }
        this.calculateTip();
        if (this.tableOpening.confirmationCash) {
          this.disableBackButton = true;
          this.loading.present('Esperando confirmación del restaurante ...', false);
          if (this.tableOpening.cashPaymentConfirmed) {
            this.hideLoader();
            this.nav.push(CloseTablePage, { store: this.store, tableOpening: this.tableOpening });
          }
        }
      });
      this.orderSubscription = this.orderProvider.ordersSubject.subscribe(res => {
        this.tableOpening.orders = this.orderProvider.getOrdersForTable(this.tableOpening.id);
        this.calculateTotalToPay();
      });
    }


    let storeId;
    this.store = this.navParasm.get('store');
    if (this.store) {
      storeId = this.store.id;
    } else if (this.moroseDebt) {
      storeId = this.moroseDebt.tableOp.storeId;
    }
    this.storeSubscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == storeId;
      })
      if (restoExist && !restoExist.isEditing) {
        this.store = restoExist;
        this.showCards = this.store != null && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY;
        this.paymentProvider.getCards(this.store).then(cards => { this.cards = cards; });
      }
    });
  }

  validateNum() {
    if (this.propinaCustom) {
      let regexResult = new RegExp(/[0-9]/).test(this.propinaCustom)
      if (!regexResult) {
        this.propinaCustom = 0;
        this.swalProvider.showInfo('La propina no es válida', 'error');
        return false;
      } else {
        this.propinaCustom = Math.abs(this.propinaCustom);
      }
    }
    return true;
  }

  orderTaken(order: Order) {
    return order.status == Enums.orderStatus.Servido || order.status == Enums.orderStatus.Preparando || (order.status == Enums.orderStatus.Cancelado && order.cancelSource == Enums.cancelSource.system);
  }

  getStoreNames() {
    for (let d of this.bookingDebt) {
      this.storeProvider.get(d.storeId).take(1).subscribe(sto => {
        d.storeName = sto.name;
      });
    }
  }

  groupBookingDebtArrayByStore(bookDebtArray) {
    this.bookingDebt = [];
    for (let debt of bookDebtArray) {
      this.findInArrayAndAdd(debt);
    }
  }

  findInArrayAndAdd(debt) {
    for (let d of this.bookingDebt) {
      if (debt.storeId == d.storeId) {
        d.total += 150;
        d.count++;
        this.totalDebt += 150;
        return;
      }
    }
    this.totalDebt += 150;
    this.bookingDebt.push({ total: debt.debt, storeId: debt.storeId, storeName: debt.storeId, count: 1 });
  }

  payWithCash() {
    this.paymentProvider.payWithCash(this.user.email, this.totalToPayWithPropina, this.store.id, PaymentOrderType.TABLE_OPENING, this.tableOpening.id, this.propinaCalcuada)
      .then(paymentId => {
        this.disableBackButton = true;
        this.tableProvider.transactionConfirmationCash(paymentId, this.totalToPayWithPropina, this.propinaCalcuada).then(suc => {
          this.orderProvider.batchSendPendingToServed(this.tableOpening);
        });
      }).catch(e => {
        this.disableBackButton = false;
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CloseTableCheckoutPage",
          function: "payWithCash L101",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
  }

  payWithCreditCard() {
    const modal = this.paymentProvider.getPaymentModal({
      amount: this.totalToPayWithPropina,
      type: PaymentOrderType.TABLE_OPENING,
      entityId: this.tableOpening.id,
      store: this.store,
      card: this.selectedCard,
      service: this.propinaCalcuada,
      fingerPrint: this.fingerPrintSessionId
    }, paymentId => {
      this.swalPaymentApproved();
      this.closeTableAndGoHome(paymentId);
    }, () => {
      this.loadingProvider.dismiss();
      this.swalPaymentDeclined();
    });
    modal.present();
  }

  closeTableAndGoHome(paymentId) {
    let closed = this.tableProvider.evaluateIfClose(this.tableFamily, this.tableOpening.userId);
    if (closed) {
      this.executeCloseTableTransaction(closed, paymentId);
    } else {
      this.executeCloseTableTransaction(closed, paymentId)
    }
  }

  executeCloseTableTransaction(closed, paymentId) {
    this.orderProvider.batchSendPendingToServed(this.tableOpening);
    this.tableProvider.transactionCloseTableOpening(closed, paymentId)
      .then(() => {
        this.paymentProvider.add(this.user, this.tableOpening, this.rut, null, paymentId);
        this.adminNotificationBadgesProvider.addNotificationTableActivity(this.tableFamily.storeId);
      })
      .then(() => { this.nav.push(CloseTablePage, { store: this.store, tableOpening: this.tableOpening }); 
      this.hideLoader(); this.loadingProvider.dismiss();
    })
      .catch((e) => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CloseTableCheckoutPage",
          function: "closeTableAndGoHome L186",
          module: "mobileApp"
        }
        this.loadingProvider.dismiss();
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
        this.hideLoader();
      });
  }

  calculateTotalToPay() {
    this.totalToPay = 0;
    this.ordersTaken = [];
    for (let i = 0; i < this.tableOpening.orders.length; i++) {
      if (this.tableOpening.orders[i].items.length > 0 && this.orderTaken(this.tableOpening.orders[i])) {
        this.ordersTaken.push(this.tableOpening.orders[i]);
        this.totalToPay = this.totalToPay + this.tableOpening.orders[i].items[0].subTotal;
        this.totalToPayWithPropina = this.totalToPay;
      }
    }
    if (this.moroseDebt) {
      this.totalToPay = this.totalToPay * (1 + (this.moroseDebt.overCharge / 100))
    } else {
      this.calculateTip();
    }
    if (this.promotionalCode) {
      if (this.promotionalCode.discountNumber != 0) {
        this.discountAmmount = this.promotionalCode.discountNumber;
        this.totalToPay = this.totalToPay - this.promotionalCode.discountNumber;
      }
      if (this.promotionalCode.discountPercent != 0) {
        this.discountAmmount = ((this.totalToPay * this.promotionalCode.discountPercent) / 100);
        this.totalToPay = this.totalToPay - this.discountAmmount;
      }
      if (this.totalToPay < 0) {
        this.totalToPay = 0;
      }
      this.calculateTip();
    }
    this.tableOpening.totalToPay = this.totalToPay;
    this.tableOpening.propina = this.propinaCalcuada;
  }

  toggleDetail() {
    this.hideDetail = !this.hideDetail;
  }
  toggleRUT() {
    this.hideRUT = !this.hideRUT;
  }
  showCustomTip() {
    this.hideTip = false;
    this.customTip();
  }

  fixedTip(tip: number) {
    this.hideTip = true;
    this.setTip(tip, Enums.tipType.PERCENT);
  }
  customTip() {
    this.setTip(Number(this.propinaCustom), Enums.tipType.VALUE);
  }

  calculateTip() {
    if (this.tipoPropina === Enums.tipType.PERCENT) {
      this.propinaCalcuada = Number(((this.totalToPay * this.propina) / 100).toFixed(2));
    } else {
      this.propinaCalcuada = Number(this.propina.toFixed(2));
    }
    this.totalToPayWithPropina = this.totalToPay + this.propinaCalcuada;
  }

  setTip(tip: number, tipType: Enums.tipType) {
    if (!tip) { tip = 0; }
    this.propina = tip;
    this.tipoPropina = tipType;
    this.calculateTip();
  }

  closeTable() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      this.swalAddCard();
      return false;
    }
    this.calculateTip();
    if (this.propina.length == 0 || this.propina == undefined) {
      this.swalProvider.showInfo('Seleccione propina por favor', 'error');
      this.hideLoader();
      return false;
    }
    if (this.payMethod == undefined) {
      this.swalSelectPaymentMethod();
      this.hideLoader();
      return false;
    } else {
      this.tableOpening.payMethod = this.payMethod.toString();
    }

    if (this.rut) {
      if (!Number(this.rut) || this.rut.length !== RUT_LENGTH) {
        this.swalProvider.showInfo('RUT inválido', 'error');
        return false;
      }
    }
    if (!this.validateNum()) {
      return false;
    }

    if (this.payMethod == PaymentType.TARJETA && this.store
      && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY && !this.selectedCard) {
      this.swalProvider.showInfo('Seleccione una tarjeta por favor.', 'error');
      return false;
    }

    this.cartProvider.clearCart();
    if (this.promotionalCode != undefined) {
      this.tableOpening.discountAmmount = this.discountAmmount;
      this.tableOpening.offerCupon = this.promotionalCode;
      this.markCodeAsUsed();
    } else {
      this.tableOpening.discountAmmount = 0;
    }
    this.tableOpening.propina = this.propinaCalcuada;
    this.tableOpening.totalToPay = this.totalToPayWithPropina;
    if (this.store) {
      this.tableOpening.storeLogoImage = this.store.logoImage;
    }
    if (this.payMethod == Enums.PaymentType.EFECTIVO) {
      this.loading.present('Esperando confirmación del restaurante ...', false);
      this.payWithCash();
    } else if (this.payMethod == Enums.PaymentType.TARJETA) {
      this.payWithCreditCard();
    }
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

  getPromoCodes() {
    let filterModal = this.modalCtrl.create(OfferPage, { fromCheckout: true });
    filterModal.onDidDismiss(data => {
      this.setPromoCode(data);
    });
    filterModal.present();
  }

  setPromoCode(coupon) {
    if (coupon) {
      this.promotionalCode = coupon;
      this.calculateTotalToPay();
    }
  }

  unsetPromoCode() {
    this.promotionalCode = null;
    this.discountAmmount = 0;
    this.calculateTotalToPay();
  }

  markCodeAsUsed() {
    if (this.promotionalCode != undefined) {
      this.promotionalCode.active = false;
      this.user.offerCupons.filter(e => e.code !== this.promotionalCode.code);
      this.userProvider.updateOfferCupons(this.user);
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
    this.loadingProvider.present();
    if (this.checkPaymentMethod() && this.payMethod == Enums.PaymentType.TARJETA) {

      const modal = this.paymentProvider.getPaymentModal({
        amount: this.totalToPay,
        type: PaymentOrderType.DEUDA,
        entityId: Date.now() + '',
        store: { id: this.user.debt.tableOp.storeId },
        fingerPrint : this.fingerPrintSessionId
      }, paymentId => {
        this.swalPaymentApproved();
        this.solveDebt();
      }, () => {
        this.loadingProvider.dismiss();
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
    this.loadingProvider.dismiss();
    this.nav.pop();
  }
  solveBookingDebt(paymentId) {
    for (let debt of this.bookingDebt) {
      this.paymentProvider.addBookingDebt(this.user, debt.total, this.payMethod, paymentId);
    }
    this.user.bookingDebt = [];
    this.userProvider.updateCustomerDebt(this.user);
    this.swalDebtCleared();
    this.hideLoader();
    this.loadingProvider.dismiss();
    this.nav.pop();
  }

  payBookingDebt() {
    this.loadingProvider.present();
    if (this.checkPaymentMethod() && this.payMethod == Enums.PaymentType.TARJETA) {
      const modal = this.paymentProvider.getPaymentModal({
        amount: this.totalDebt,
        type: PaymentOrderType.DEUDA,
        entityId: Date.now() + '',
        store: { id: this.user.bookingDebt[0].storeId },
        fingerPrint: this.fingerPrintSessionId
      }, paymentId => {
        this.swalPaymentApproved();
        this.solveBookingDebt(paymentId);
      }, () => {
        this.hideLoader();
        this.loadingProvider.dismiss();
        this.swalPaymentDeclined();
      });
      modal.present();
    }
  }

  checkPaymentMethod() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      this.loadingProvider.dismiss();
      this.swalAddCard();
      return false;
    }
    if (this.payMethod == undefined) {
      this.loadingProvider.dismiss();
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

  ionViewWillLeave() {
    if (this.storeSubscription) this.storeSubscription.unsubscribe(); this.storeSubscription = null;
    if (this.tableSubscription) this.tableSubscription.unsubscribe(); this.tableSubscription = null;
    if (this.orderSubscription) this.orderSubscription.unsubscribe(); this.orderSubscription = null;
    this.hideLoader();
  }
  hideLoader() {
    this.loading.dismiss();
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
        this.loadingProvider.dismiss();
      }).catch(e => {
        this.swalProvider.showInfo(
          'Ocurrió un error al borrar la tarjeta por favor, inténtelo nuevamente.',
          'error'
        );
        this.loadingProvider.dismiss();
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
  onChangePaymentMethod() {
    this.showTip = this.store && ((this.store.paymentProvider != PAYMENT_PROVIDER.GEOPAY) ||
      (this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY && this.selectedCard && this.selectedCard.TipAccepted) ||
      this.payMethod == PaymentType.EFECTIVO);
    if (!this.showTip)
      this.fixedTip(0);
  }
}
declare var kommunicate: any;
