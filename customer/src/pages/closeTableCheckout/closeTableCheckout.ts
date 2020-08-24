import { SettingsProvider } from './../../providers/settings/settings';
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
import { NotificationUserProvider } from '../../providers/notificationUser/notificationUser';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { Bookings } from '../../models/bookings';
import { BookingProvider } from '../../providers/booking/booking';
import { Discount } from '../../providers/API/model/PaymentForEmail';
import { LandingPage } from '../landing/landing';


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
  booking: Bookings;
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
  fingerPrintSessionId: string;
  notificationSubscription: Subscription;
  prevOrders: Array<Order>;
  surcharge: number;
  surchargeEnabled: boolean;
  discounts: Discount[];
  loadingDiscounts: boolean;

  constructor(
    public nav: NavController, public navParasm: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public cartProvider: CartProvider, public toastCtrl: ToastController,
    public modalCtrl: ModalController, public orderProvider: OrderProvider,
    private storeProvider: StoreProvider, private loading: LoadingProvider, private swalProvider: SwalProvider,
    public generalProvider: GeneralProvider, public logProvider: LogProvider, private platform: Platform,
    private paymentProvider: PaymentProvider, private loadingProvider: LoadingProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public notificationUserProvider: NotificationUserProvider, public commonCodeProvider: CommonCodeProvider, public bookingProvider: BookingProvider,
    public srIntegrationProvider: SRIntegrationProvider, private settingsProvider: SettingsProvider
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
        this.tableOpening.culteryPrice = Number(this.store.cutlery ? this.store.culteryPrice : 0);
      }
      this.calculateTotalToPay();
      this.dismiss();
      this.debtSwal();
    } else {
      this.propina = 10;
      this.tableSubscription = this.tableProvider.tableOpeningFamilySubject.subscribe(res => {
        this.tableFamily = res;
        this.tableOpening = this.tableProvider.getCurrentTableOpening();
        if (this.tableFamily.bookingId) {
          this.bookingProvider.getBooking(this.tableFamily.bookingId).then(res => {
            let aux: any = res;
            this.booking = aux;
            this.calculateTotalToPay();
            this.dismiss();
          })
        } else {
          this.dismiss();
        }
        this.rut = "";
        if (this.store && this.store.cutlery && this.store.culteryPrice > 0) {
          this.tableOpening.culteryPrice = Number(this.store.cutlery ? this.store.culteryPrice : 0);
          this.culteryPrice = this.tableOpening.culteryPrice;
        }

        if (this.tableOpening.confirmationCash) {
          this.disableBackButton = true;
          this.loading.present('Esperando confirmación del restaurante ...', false);
        }
        if (this.tableOpening.cashPaymentConfirmed) {
          this.checkSoftRestPayment();
          this.hideLoader();
          this.nav.setRoot(CloseTablePage, { store: this.store, tableOpening: this.tableOpening });
        }
      });
      this.orderSubscription = this.orderProvider.ordersSubject.subscribe(res => {
        this.loading.present();
        if (this.prevOrders) {
          let prevCancAmount = this.prevOrders.filter(or => {
            return or.status == Enums.orderStatus.Cancelado;
          }).length;
          let nowCancAmount = this.tableOpening.orders.filter(or => {
            return or.status == Enums.orderStatus.Cancelado;
          }).length;
          if (prevCancAmount != nowCancAmount && this.tableOpening.orders.length == nowCancAmount) {
            this.nav.pop();
            this.dismiss();
          } else {
            this.calculateTotalToPay();
            this.dismiss();
          }
        } else {
          this.tableOpening.orders = this.orderProvider.getOrdersForTable(this.tableOpening.id);
          this.prevOrders = this.commonCodeProvider.cloneArray(this.tableOpening.orders);
          this.calculateTotalToPay();
          this.dismiss();
        }
      });
      this.notificationSubscription = this.notificationUserProvider.getUserNotifications().subscribe(res => {
        let notis: any = res;
        for (let noti of notis) {
          if (noti.from == "cash") {
            let type = noti.type !== undefined ? noti.type : 'info';
            this.swalProvider.showNotificationSimple(noti.msg, type);
            let btn2 = document.getElementById("btnGiveOptionsCancel");
            btn2.addEventListener("click", e => {
              this.notificationUserProvider.deleteNotification(noti);
              this.commonCodeProvider.setTimeOut(function () { Swal.close(); }, 300);
            })
          }
        }
      })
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

  payAmount() {
    return this.store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO ?
      this.tableOpening.totalToPay + this.propinaCalcuada + this.surcharge
      : this.tableOpening.totalToPay + this.propinaCalcuada;
  }

  payWithCash(isPOS?: boolean) {
    this.disableBackButton = true;
    this.tableProvider.transactionConfirmationCash(this.tableOpening, isPOS, this.booking).then(suc => {
      this.commonCodeProvider.buttonClickedFalse();
    });
  }

  payWithCreditCard() {
    const modal = this.paymentProvider.getPaymentModal({
      amount: this.payAmount(),
      type: PaymentOrderType.TABLE_OPENING,
      entityId: this.tableOpening.id,
      store: this.store,
      card: this.selectedCard,
      service: this.propinaCalcuada,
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
    this.orderProvider.batchSendPendingToServed(this.tableOpening);
    this.tableProvider.transactionCloseTableOpening(closed, paymentId, this.tableOpening)
      .then(() => {
        this.paymentProvider.add(this.user, this.tableOpening, this.rut, null, paymentId);
        this.checkSoftRestPayment(paymentId);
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

  async checkSoftRestPayment(paymentId?: number) {
    if (this.store.softIntegrated && this.store.softName && this.store.softId) {
      await this.srIntegrationProvider.closeTable(this.store, this.tableOpening);

      let payMethod;
      if (paymentId) {
        payMethod = await this.paymentProvider.getPaymentInfo(paymentId).then(payment => { return payment.CardBrand });
      } else {
        payMethod = PaymentType.EFECTIVO;
      }        
      this.srIntegrationProvider.sendPaymentToSoftRestaurant(
        this.store, this.tableOpening.totalToPay, payMethod, this.tableOpening.id, null, this.tableOpening.tableNumber
      );
    }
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

    this.totalToPayWithPropina = this.totalToPay + this.propinaCalcuada + this.surcharge;
  }

  setTip(tip: number, tipType: Enums.tipType) {
    if (!tip) { tip = 0; }
    this.propina = tip;
    this.tipoPropina = tipType;
    this.calculateTip();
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
      if (this.propina.length == 0 || this.propina == undefined) {
        this.swalProvider.showInfo('Seleccione propina por favor', 'error');
        this.commonCodeProvider.buttonClickedFalse();
        this.hideLoader();
        return false;
      }
      if (this.payMethod == undefined) {
        this.swalSelectPaymentMethod();
        this.hideLoader();
        this.commonCodeProvider.buttonClickedFalse();
        return false;
      }
      if (this.rut) {
        if (!Number(this.rut) || this.rut.length !== RUT_LENGTH) {
          this.swalProvider.showInfo('RUT inválido', 'error');
          this.commonCodeProvider.buttonClickedFalse();
          return false;
        }
      }
      if (!this.validateNum()) {
        this.commonCodeProvider.buttonClickedFalse();
        return false;
      }
      this.cartProvider.clearCart();
      if (this.promotionalCode != undefined) {
        this.markCodeAsUsed();
      } else {
        this.tableOpening.discountAmmount = 0;
      }
      this.tipoPropina === Enums.tipType.PERCENT ? this.tableOpening.tipPercentage = this.propina : this.tableOpening.tipAmount = Number(this.propina.toFixed(2));
      if (this.store) {
        this.tableOpening.storeLogoImage = this.store.logoImage;
      }
      this.calculateTotalToPay();
      if (this.payMethod == Enums.PaymentType.EFECTIVO) {
        this.loading.present('Esperando confirmación del restaurante ...', false);
        this.payWithCash(false);
      } else if (this.payMethod == Enums.PaymentType.TARJETA) {
        this.tableOpening.payMethod = this.payMethod.toString();
        this.payWithCreditCard();
      } else if (this.payMethod == Enums.PaymentType.POS) {
        this.loading.present('Esperando confirmación del restaurante ...', false);
        this.payWithCash(true);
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
      if (this.promotionalCode) {
        this.tableOpening.promotionalCode = this.promotionalCode;
        this.calculateTotalToPay();
      }
    }
  }

  calculateTotalToPay() {
    if (this.tableFamily && (!this.tableFamily.bookingId || (this.tableFamily.bookingId && this.booking))) {
      let nonCanceledOrders = this.tableOpening.orders.filter(ord => {
        return ord.status != Enums.orderStatus.Cancelado;
      }).length
      if (nonCanceledOrders > 0) {
        this.totalToPay = this.tableProvider.calculateTotalToPay(this.tableOpening, this.booking && this.booking.cutleryPriceCharged && this.booking.userId == this.tableOpening.userId);
        this.calculateTip();
      } else {
        this.totalToPay = 0;
        this.totalToPayWithPropina = 0;
      }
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

  totalDiscounts(): number {
    let totalDiscounts = 0.0
    if (this.discounts) {
      for (const discount of this.discounts) {
        totalDiscounts += discount.Amount;
      }
    }
    return totalDiscounts;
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
    const amount = this.store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO ? this.totalToPay + this.surcharge : this.totalToPay;
    this.loadingProvider.present();
    if (this.checkPaymentMethod() && this.payMethod == Enums.PaymentType.TARJETA) {
      const modal = this.paymentProvider.getPaymentModal({
        amount: amount,
        type: PaymentOrderType.DEUDA,
        entityId: this.user.debt.tableOp.id,
        store: this.store,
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
  solveBookingDebt(paymentId) {
    for (let debt of this.bookingDebt) {
      this.paymentProvider.addBookingDebt(this.user, debt.total, this.payMethod, paymentId);
    }
    this.user.bookingDebt = [];
    this.userProvider.updateCustomerDebt(this.user);
    this.swalDebtCleared();
    this.hideLoader();
    this.dismiss();
    this.nav.pop();
  }

  payBookingDebt() {
    if (!this.validateCards())
      return false;

    this.loadingProvider.present();
    if (this.checkPaymentMethod() && this.payMethod == Enums.PaymentType.TARJETA) {
      const modal = this.paymentProvider.getPaymentModal({
        amount: this.totalDebt,
        type: PaymentOrderType.DEUDA,
        entityId: this.user.bookingDebt[0].bookingId,
        store: { id: this.user.bookingDebt[0].storeId },
        fingerPrint: this.fingerPrintSessionId,
        card: this.selectedCard
      }, paymentId => {
        this.swalPaymentApproved();
        this.solveBookingDebt(paymentId);
      }, () => {
        this.hideLoader();
        this.dismiss();
        this.swalPaymentDeclined();
      });
      modal.present();
    }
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

  ionViewWillLeave() {
    if (this.storeSubscription) this.storeSubscription.unsubscribe(); this.storeSubscription = null;
    if (this.tableSubscription) this.tableSubscription.unsubscribe(); this.tableSubscription = null;
    if (this.orderSubscription) this.orderSubscription.unsubscribe(); this.orderSubscription = null;
    if (this.notificationSubscription) this.notificationSubscription.unsubscribe(); this.notificationSubscription = null;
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
    return options.map(option => {
     return option.qty>1?option.name + " x "+option.qty:option.name
    }).join(", ");
  }

  addCard() {
    const modal = this.paymentProvider.getAddCardModal(this.store);
    modal.onDidDismiss(data => {
      if (data && data.cards) {
        this.cards = data.cards;
        this.selectedCard = undefined;
      }
      this.commonCodeProvider.buttonClickedFalse();
    });
    modal.present();
  }
  onChangePaymentMethod() {
    if (this.payMethod !== PaymentType.TARJETA) {
      this.discounts = [];
    }
    this.showTip = this.store && (
      (this.store.paymentProvider != PAYMENT_PROVIDER.GEOPAY) ||
      (this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY && this.selectedCard && this.selectedCard.TipAccepted) ||
      this.payMethod == PaymentType.EFECTIVO ||
      this.payMethod == PaymentType.POS
    );
    if (!this.showTip) { this.fixedTip(0) };
  }

  selectCashOrPos() {
    this.selectedCard = null;
    this.onChangePaymentMethod();
  }
  selectCreditCard() {
    this.payMethod = PaymentType.TARJETA;
    this.onChangePaymentMethod();
    this.discounts = [];
    this.loadingDiscounts = true;
    this.paymentProvider.getDiscounts(this.totalToPay, this.selectedCard.FirstSixDigits, this.store.id).then(discounts => {
      this.discounts = discounts;
      this.loadingDiscounts = false;
    }).catch(() => {
      this.loadingDiscounts = false;
    });
  }
  dismiss() {
    if (!this.tableOpening.confirmationCash || !(this.tableOpening.confirmationCash && !this.tableOpening.cashPaymentConfirmed)) {
      this.loadingProvider.dismiss()
    };
  }
}
declare var kommunicate: any;
