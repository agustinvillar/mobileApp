import { SettingsProvider } from './../../providers/settings/settings';
import { PaymentOrderType, PaymentType } from './../../providers/enums';
import { Store, PAYMENT_PROVIDER } from './../../models/store';
import { PaymentProvider } from './../../providers/payment/payment';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, ModalController, Platform, Select, Modal } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CartProvider } from "../../providers/cart/cart";
import { CloseTablePage } from '../closeTable/closeTable';
import { TableOpening } from "../../models/tableOpening";
import { ToastController } from 'ionic-angular';
import { OfferPage } from "../offer/offer";
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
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
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { NotificationUserProvider } from '../../providers/notificationUser/notificationUser';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { Bookings } from '../../models/bookings';
import { BookingProvider } from '../../providers/booking/booking';
import { Discount } from '../../providers/API/model/PaymentForEmail';
import { ModalPayForAllPage } from '../modal-pay-for-all/modal-pay-for-all';
import { 
  ERROR_PAY_FOR_ALL_NAVIGATION_TITLE, ERROR_PAY_FOR_ALL_NAVIGATION_QUESTION, 
  MSG_PAY_FOR_ALL_NEW_TABLE_JOINED, INVALID_TIP, ERROR_SELECT_PAYMENT_METHOD,
  ERROR_ADD_CARD, ERROR_SELECT_CARD, ERROR_CARD_REMOVAL, ERROR_PAYMENT_FAILED
} from '../../providers/errors';
import { Subscription } from 'rxjs';
import { ApprateProvider } from '../../providers/apprate/apprate';
import { NotificationProvider } from '../../providers/notification/notification';
import { OfferCuponProvider } from '../../providers/offerCupon/offerCupon';
import { OfferCupon } from '../../models/offerCupon';

@Component({
  selector: 'page-closeTableCheckout',
  templateUrl: 'closeTableCheckout.html'
})
export class CloseTableCheckoutPage {
  readonly DEFAULT_TIP: number = 10;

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
  hideDetail: boolean = true;
  hideRUT: boolean = true;
  hideTip: boolean = true;
  payMethod: Enums.PaymentType;
  payMethods = Enums.PaymentType;
  tiposPropina = Enums.tipType;
  propina: any = this.DEFAULT_TIP;
  propinaCustom: any = '';
  tipoPropina: Enums.tipType = Enums.tipType.PERCENT;  
  rut: string;
  culteryPrice: number = 0;
  booking: Bookings;
  cards: Card[];
  selectedCard: Card;
  storeSubscription: Subscription;
  tableSubscription: Subscription;
  orderSubscription: Subscription;
  subscribeAllOrders: Subscription;
  showCards: boolean;
  disableBackButton: boolean = false;
  fingerPrintSessionId: string;
  notificationSubscription: Subscription;
  prevOrders: Array<Order>;
  allOtherOrders: Array<Order>;
  surcharge: number;
  surchargeEnabled: boolean;
  discounts: Discount[];
  loadingDiscounts: boolean;
  payAllOrders?: Array<Order> = [];
  canPayForAll: boolean = false;
  prevFamily: TableOpeningFamily;
  totalToPay: number = 0;
  listenToSubscription: boolean = true;
  famOrders:any;
  paymentCoupons: OfferCupon[];
  offerPageModal: Modal;

  constructor(
    public nav: NavController, public navParasm: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public cartProvider: CartProvider, public toastCtrl: ToastController,
    public modalCtrl: ModalController, public orderProvider: OrderProvider, 
    private storeProvider: StoreProvider, private loading: LoadingProvider, private swalProvider: SwalProvider,
    public generalProvider: GeneralProvider, public logProvider: LogProvider, private platform: Platform,
    private paymentProvider: PaymentProvider, private loadingProvider: LoadingProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public notificationUserProvider: NotificationUserProvider, public commonCodeProvider: CommonCodeProvider, public bookingProvider: BookingProvider,
    public srIntegrationProvider: SRIntegrationProvider, private settingsProvider: SettingsProvider,
    private appRateProvider: ApprateProvider, public notificationProvider:NotificationProvider, public offerCuponProvider: OfferCuponProvider
  ) {    
    this.surchargeEnabled = this.settingsProvider.getSurchargeEnabled();
    this.surcharge = this.settingsProvider.getSurcharge();
  }

  ionViewWillEnter() {
    this.propina = this.propina || this.DEFAULT_TIP;
    this.onChangePaymentMethod();
  }

  ionViewDidEnter() {
    this.loadingProvider.present();
    let storeId;
    this.store = this.navParasm.get('store');
    if (this.store) {
      storeId = this.store.id;
    }
    this.user = this.userProvider.getCurrentUser();
    this.tableSubscription = this.tableProvider.tableOpeningFamilySubject.subscribe(async res => {
      this.tableFamily = res;
      if (!this.tableOpening || !this.tableOpening.isPayingFlow) {
        this.tableOpening = this.tableProvider.getCurrentTableOpening();
      }
      if (this.listenToSubscription) {
        if (this.tableFamily) this.prevFamily = this.commonCodeProvider.cloneObject(this.tableFamily);
        this.tableFamily = res;
        this.tableOpening = this.tableProvider.getCurrentTableOpening();
        
        if (this.offerPageModal && this.tableOpening.paidByOther && !this.tableFamily.closed) {
          this.offerPageModal.dismiss();
        }
        
        if (!this.tableFamily.closed && !this.tableOpening.closed && !this.tableOpening.isPayingFlow) {
          await this.getOrders();
          this.checkIfSomeoneJoinedPayForAll();
          this.calculateTotalToPay();
          if (this.tableOpening.payingForAll && !this.tableOpening.paidByOther) this.loadingProvider.dismiss();
          this.dismiss();
          this.checkIfIcanStillPay();
          this.rut = "";
          if (this.store && this.store.cutlery && this.store.culteryPrice > 0) {
            this.culteryPrice = Number(this.store.culteryPrice);
            this.tableFamily.culteryPricePerHead = this.culteryPrice;
          }
        }
        if (this.tableOpening.confirmationCash) {
          this.disableBackButton = true;
          this.loading.present('Esperando confirmación del restaurante ...', false);
        }
        if (this.tableOpening.cashPaymentConfirmed) {
          this.hideLoader();
          this.nav.setRoot(CloseTablePage, { store: this.store, tableOpening: this.tableOpening }).then(() => {
            if (!this.user.didPromptRate) {
              this.appRateProvider.promptRate();
            }
          });
        }
      }
    });

    if (this.subscribeAllOrders) this.subscribeAllOrders.unsubscribe();

    this.subscribeAllOrders = this.orderProvider.ordersSubject.subscribe(async res => {
      if (this.listenToSubscription) {
        await this.getOrders();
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
            await this.calculateTotalToPay();
            this.dismiss();
          }
        } else {
          this.prevOrders = this.commonCodeProvider.cloneArray(this.tableOpening.orders);
          await this.calculateTotalToPay();
          this.dismiss();
        }
      }
    });

    this.notificationSubscription = this.notificationUserProvider.getUserNotifications().subscribe(async res => {
      let notis: any = res;
      for (let noti of notis) {
        if (noti.from === "cash") { 
          await this.swalProvider.showNotification(
            noti.msg, 
            noti.type || 'info', 
            { confirmButtonText: 'volver' }
          );
          this.notificationUserProvider.deleteNotification(noti);
        }
      }
    });
    this.storeSubscription = this.storeProvider.storesSubject.subscribe(res => {
      if (this.listenToSubscription) {
        let restoExist = res.find(sto => {
          return sto.id == storeId;
        })
        if (restoExist && !restoExist.isEditing) {
          this.store = restoExist;
          if (restoExist.cutlery) {
            this.culteryPrice = restoExist.culteryPrice;
            this.tableFamily.culteryPricePerHead = this.culteryPrice;
          }
          this.calculateTotalToPay();
          this.showCards = this.store != null && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY;

          this.paymentProvider.getCards(this.store).then(cards => {
            let cardStillExists;
            if (this.selectedCard) {
              cardStillExists = cards.filter(card => {
                card.Id == this.selectedCard.Id;
              });
            }
            if (!cardStillExists) this.cards = cards;
          });
        }
      }
    });
    this.platform.registerBackButtonAction(() => {
      if (!this.disableBackButton) {
        if (this.nav.canGoBack()) {
          if (this.tableOpening.payingForAll) {
            this.swalBackNavigationCancelPayForAll();
          } else {
            this.nav.pop();
          }
        }
      }
    });
  }

  async getOrders() {
    if (this.tableFamily) {
      this.famOrders = await this.orderProvider.getAllFamilyOrdersQuery(this.tableFamily.id);
      this.orderProvider.loadOrdersFamily(this.tableFamily, this.famOrders);
      this.payAllOrders = this.orderProvider.filterPayForAllOrders(this.famOrders, this.tableFamily, this.tableOpening);
      this.allOtherOrders = this.orderProvider.filterOtherPeopleOrders(this.tableFamily, this.tableOpening);
    }
  }

  ionViewCanLeave() {
    if (!this.tableOpening.closed && this.tableOpening.payingForAll) {
      this.swalBackNavigationCancelPayForAll();
    } else {
      return true;
    }
  }

  checkIfSomeoneJoinedPayForAll() {
    let name;
    if (this.prevFamily && this.tableOpening.payingForAll) {
      this.prevFamily.tableOpenings.forEach(oldTo => {
        this.tableFamily.tableOpenings.forEach(newTo => {
          if (oldTo.id == newTo.id && newTo.id != this.tableOpening) {
            if (oldTo.isPayingFlow && !newTo.isPayingFlow && oldTo.isPayingFlow != newTo.isPayingFlow && !newTo.closed) {
              name = newTo.userName;
            }
            if (oldTo.confirmationCash && !oldTo.cashPaymentConfirmed && !newTo.confirmationCash && !newTo.cashPaymentConfirmed) {
              name = newTo.userName;
            }
          }
        });
      });
      if (name) {
        this.swalProvider.showInfo(MSG_PAY_FOR_ALL_NEW_TABLE_JOINED + name, 'info');
      }
    }
  }

  checkIfIcanStillPay() {
    this.canPayForAll = false;
    for (let to of this.tableFamily.tableOpenings) {
      if (to.id != this.tableOpening.id) this.canPayForAll = this.canPayForAll || (!to.closed && !to.confirmationCash && !to.isPayingFlow);
    }
    if (this.tableOpening.payingForAll && !this.canPayForAll) {
      this.tableProvider.transactionPayAll(this.tableOpening, false);
    }
  }

  validateNum() {
    if (this.propinaCustom) {
      let regexResult = new RegExp(/[0-9]/).test(this.propinaCustom)
      if (!regexResult) {
        this.propinaCustom = 0;
        this.swalProvider.showInfo(INVALID_TIP, 'error');
        return false;
      } else {
        this.propinaCustom = Math.abs(this.propinaCustom);
      }
    }
    return true;
  }

  payAmount() {
    return this.store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO ?
      this.tableOpening.totalToPay + this.tableOpening.propina + this.surcharge
      : this.tableOpening.totalToPay + this.tableOpening.propina;
  }

  async paymentFlowStart() {
    this.tableOpening.isPayingFlow = true;
    this.stopListeningToSubscription();
    await this.tableProvider.transactionIsOnPayPage(this.tableOpening, true);

    this.paymentCoupons = [];
    if (this.tableOpening.offerCupon || (this.tableOpening.payingForAll && this.tableFamily.offerCupon)) {
      this.paymentCoupons.push(this.tableFamily.offerCupon)
    }
  }

  paymentDeclined() {
    this.resumeListeningToSubscription();
    this.tableProvider.transactionIsOnPayPage(this.tableOpening, false);
    this.commonCodeProvider.buttonClickedFalse();
    this.dismiss();
    this.swalPaymentDeclined();
  }

  paymentApproved(paymentId: number) {    
    this.commonCodeProvider.buttonClickedFalse();
    this.swalPaymentApproved();
    this.notificationProvider.addSoundNotification(this.store.id, Enums.SoundNotificationType.PAYMENT_RECIEVED, null, null);
    this.executeCloseTableTransaction(paymentId);
  }

  async payWithCoupon() {
    this.loadingProvider.present();
    await this.paymentFlowStart();
    
    try {
      const paymentId = await this.paymentProvider.payWithCoupon({
        storeId: this.store.id,
        type: PaymentOrderType.TABLE_OPENING,
        entity: this.tableOpening.id,
        offerCupons: this.paymentCoupons,
        discountAmount: this.getofferCouponDiscount()
      });
      this.paymentApproved(paymentId);
      
    } catch(e) {
      this.paymentDeclined();
    }
  }

  async payWithCreditCard() {
    await this.paymentFlowStart();
    
    const modal = this.paymentProvider.getPaymentModal({
      amount: this.payAmount(),
      type: PaymentOrderType.TABLE_OPENING,
      entityId: this.tableOpening.id,
      store: this.store,
      card: this.selectedCard,
      service: this.tableOpening.propina,
      fingerPrint: this.fingerPrintSessionId,
      offerCupons: this.paymentCoupons,
      discountAmount: this.getofferCouponDiscount()
    }, paymentId => {
      this.paymentApproved(paymentId);
    }, () => {
      this.paymentDeclined();
    });
    modal.present();
  }

  async payWithCash(isPOS?: boolean) {
    this.disableBackButton = true;
    this.stopListeningToSubscription();
    await this.tableProvider.transactionConfirmationCash(this.tableOpening, this.famOrders, isPOS);

    this.commonCodeProvider.buttonClickedFalse();
    if (!this.tableOpening.confirmationCash) this.resumeListeningToSubscription();
  }

  executeCloseTableTransaction(paymentId) {
    this.orderProvider.batchSendPendingToServed(this.tableOpening.payingForAll ? this.payAllOrders : this.tableOpening.orders);
    this.tableProvider.transactionCloseTableOpening(paymentId, this.tableOpening, this.famOrders, this.tableOpening.payingForAll)
      .then(tableFamily => {
        if (this.tableOpening.payingForAll) this.tableOpening.orders = this.payAllOrders;
        if (this.store) {
          this.tableOpening.storeLogoImage = this.store.logoImage;
        }
        if (this.tableOpening.payingForAll) this.tableOpening.orders = this.payAllOrders;
        this.paymentProvider.add({
          user: this.user, 
          tableOpening: this.tableOpening, 
          tableOpeningFamily: tableFamily, 
          rut: this.rut, 
          paymentId: paymentId
        });
        this.srIntegrationProvider.checkSoftRestCCPayment({
          store: this.store, 
          tableOpening: this.tableOpening, 
          tableFamily: tableFamily, 
          paymentId: paymentId
        });
        this.adminNotificationBadgesProvider.addNotificationTableActivity(this.tableFamily.storeId);
      })
      .then(() => {
        this.nav.setRoot(CloseTablePage, { store: this.store, tableOpening: this.tableOpening }).then(() => {
          if (!this.user.didPromptRate) {
            this.appRateProvider.promptRate();
          }
        });
        this.tableProvider.closedTablePush(this.tableOpening);
        this.hideLoader();
        this.dismiss();
      })
      .catch((e) => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CloseTableCheckoutPage",
          function: "executeCloseTableTransaction L186",
          module: "mobileApp"
        }
        this.resumeListeningToSubscription();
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

  setTip(tip: number, tipType: Enums.tipType) {
    if (!tip) { tip = 0; }
    this.propina = tip;
    this.tipoPropina = tipType;
    this.calculateTotalToPay();
  }

  validateCards() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      this.swalAddCard();
      return false;
    }
    if (this.payMethod == PaymentType.TARJETA && this.store
      && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY && !this.selectedCard) {
      this.swalProvider.showInfo(ERROR_SELECT_CARD, 'error');
      return false;
    }
    return true;
  }

  closeTable() {
    this.commonCodeProvider.clickButtonCall(async () => {
      if (!this.validate()) return;

      this.cartProvider.clearCart();      
      await this.calculateTotalToPay();            
      if (this.totalToPay === 0) return this.payWithCoupon();

      switch (this.payMethod) {
        case Enums.PaymentType.EFECTIVO:
          this.loading.present('Esperando confirmación del restaurante ...', false);
          this.payWithCash(false);
          break;
        case Enums.PaymentType.TARJETA:
          this.loading.present();
          this.tableOpening.payMethod = this.payMethod.toString();
          this.payWithCreditCard();
          break;
        case Enums.PaymentType.POS:
          this.loading.present('Esperando confirmación del restaurante ...', false);
          this.payWithCash(true);
          break;
        default:
          break;
      }
    })
  }

  validate(): boolean {
    if (this.totalToPay === 0) return true;

    if (!this.validateCards()) return false;

    if (this.propina.length == 0 || this.propina == undefined) {
      this.swalProvider.showInfo(INVALID_TIP, 'error');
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
      this.swalProvider.showInfo(INVALID_TIP, 'error');
      this.commonCodeProvider.buttonClickedFalse();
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

  getPromoCodes() {
    this.offerPageModal = this.modalCtrl.create(OfferPage, { fromCheckout: true, storeId: this.store.id  });
    this.offerPageModal.onDidDismiss(data => {
      this.setPromoCode(data);
    });
    this.offerPageModal.present();
  }

  async setPromoCode(coupon: OfferCupon) {
    if (!coupon) return;
    try {
      this.loadingProvider.present();
      await this.offerCuponProvider.transactionCouponUpdate({ 
        'coupon': coupon, 
        'action': Enums.UpdateType.ADD,
        'tableOpening': this.tableOpening
      });
      await this.calculateTotalToPay();
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo('¡Disfruta tu descuento!', 'success', 2000, false);    
    } catch (e) {
      this.loadingProvider.dismiss();
      e.error && e.error.Message ?
        this.swalProvider.showInfo(e.error.Message, 'error') :
        this.swalProvider.showInfo(e, 'error');
    }
  }

  calculateTotalToPay() {
    if (!this.tableOpening.closed) {
      this.resetTableOpeningTip();
      this.tableOpening.culteryPriceAmount = 0;
      this.tableOpening.cutleryPriceTotal = 0;
      if (this.tableFamily) {
        this.tableProvider.evaluateCulteryInFamily(this.tableFamily, this.tableOpening);
        let nonCanceledOrders = this.tableOpening.orders.filter(ord => {
          return ord.status != Enums.orderStatus.Cancelado;
        }).length
        if (this.tableOpening.payingForAll) {
          this.tableProvider.calculateTotalToPayFamily(this.tableFamily, this.tableOpening, Number(this.culteryPrice));
        } else {
          if (nonCanceledOrders > 0) {
            if(this.tableFamily.storeDiscountAmount){
              this.tableOpening.storeDiscountAmount = this.tableFamily.storeDiscountAmount;
              this.tableOpening.storeDiscountType = this.tableFamily.storeDiscountType;
            }
            this.tableOpening.totalToPay = this.tableProvider.calculateTotalToPay(this.tableOpening, Number(this.culteryPrice), this.tableFamily.artisticCutlery);
          } else {
            this.tableOpening.totalToPay = 0;
            this.tableOpening.totalToPayWithPropina = 0;
          }
        }
        this.evaluateIfDiscountsApply().then(res => {
          let surcharge = this.payMethod == Enums.PaymentType.TARJETA ? this.surcharge : 0;
          this.totalToPay = this.commonCodeProvider.roundNumberTwoDecimals(Number((this.tableOpening.totalToPayWithPropina) - this.totalDiscounts() + surcharge));
          this.tableOpening.surcharge = surcharge;
          this.tableOpening.discounts = this.discounts;
          
        })
      }
    }
    return 0;
  }
  
  getofferCouponDiscount() {
    if (this.tableOpening.offerCupon || (this.tableOpening.payingForAll && this.tableFamily.offerCupon)) {
      return this.tableFamily.discountAmmount ? 
        this.tableFamily.discountAmmount : 
        this.tableOpening.discountAmmount;
    }
    return 0;
  }

  async calculateTotalToPay() {
    this.loadingProvider.present();
    if (!this.tableOpening || this.tableOpening.closed) return;

    this.resetTableOpeningTip();
    this.tableOpening.culteryPriceAmount = 0;
    this.tableOpening.cutleryPriceTotal = 0;
    if (!this.tableFamily) return;

    this.tableProvider.evaluateCulteryInFamily(this.tableFamily, this.tableOpening);
    this.tableOpening.surcharge = this.payMethod == Enums.PaymentType.TARJETA ? this.surcharge : 0; 
    await this.getDiscounts();

    if (this.tableOpening.payingForAll) {
      this.tableProvider.calculateTotalToPayFamily(this.tableFamily, this.tableOpening);
    } else {
      this.tableOpening.totalToPay = this.tableProvider.calculateTotalToPay(this.tableOpening);
    }

    this.totalToPay = this.tableOpening.totalPaidByClient;
    await this.hideLoader();
  }

  async unsetPromoCode() {
    const swal = await this.swalProvider.showRemoveCouponConfirm();
    if (!swal.value) return;

    try {
      this.loadingProvider.present();
      await this.offerCuponProvider.transactionCouponUpdate({ 
        'coupon': this.tableOpening.offerCupon, 
        'action': Enums.UpdateType.REMOVE,
        'tableOpening': this.tableOpening
      });
      await this.calculateTotalToPay();
      this.loadingProvider.dismiss();
    } catch (error) {
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(error, 'error');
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
          if (this.tableOpening.payingForAll) {
            this.swalBackNavigationCancelPayForAll();
          } else {
            this.select.close();
          }
        });
      });
    }
  }

  payForAll() {
    if (!this.tableOpening.payingForAll) {
      let modal = this.modalCtrl.create(ModalPayForAllPage, { tableOpeningFamily: this.tableFamily, tableOpening: this.tableOpening });
      modal.onDidDismiss((data) => {
        if (data) {
          this.calculateTotalToPay();
        }
      });
      modal.present();
    } else {
      this.loadingProvider.present();
      this.tableProvider.transactionPayAll(this.tableOpening, false).then(res => {
        this.tableOpening.payingForAll = false;
        this.loadingProvider.dismiss();
      });
    }
  }

  ionViewDidLeave() {
    if (this.storeSubscription) this.storeSubscription.unsubscribe(); this.storeSubscription = null;
    if (this.tableSubscription) this.tableSubscription.unsubscribe(); this.tableSubscription = null;
    if (this.orderSubscription) this.orderSubscription.unsubscribe(); this.orderSubscription = null;
    if (this.subscribeAllOrders) this.subscribeAllOrders.unsubscribe();
    if (this.notificationSubscription) this.notificationSubscription.unsubscribe(); this.notificationSubscription = null;
    this.hideLoader();
  }

  async hideLoader() {
    if (!this.tableOpening.paidByOther && (!this.tableOpening.confirmationCash || !(this.tableOpening.confirmationCash && !this.tableOpening.cashPaymentConfirmed))) {
      await this.loadingProvider.dismiss()
    };
  }

  async deleteCard() {
    try {
      const cards = await this.paymentProvider.deleteCardConfirm(this.selectedCard, this.store);
      if (cards !== false) this.cards = cards;       
    } catch(e) {
      this.swalProvider.showInfo(ERROR_CARD_REMOVAL, 'error');
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "CloseTableCheckoutPage",
        function: "deleteCard L97",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
    this.loadingProvider.dismiss();
  }

  swalPaymentDeclined() {
    this.loadingProvider.dismiss();
    this.swalProvider.showInfo(ERROR_PAYMENT_FAILED, 'error');
  }
  swalPaymentApproved() {
    this.swalProvider.showInfo('¡Tu pago ha sido confirmado!', 'success', 2000, false);
  }
  swalAddCard() {
    this.swalProvider.showInfo(ERROR_ADD_CARD, 'error');
  }
  swalSelectPaymentMethod() {
    this.swalProvider.showInfo(ERROR_SELECT_PAYMENT_METHOD, 'error');
  }

  async swalBackNavigationCancelPayForAll() {
    if (!this.tableFamily.closed && !this.tableOpening.closed) {
      const swal = await this.swalProvider.showGeneric({
        title: ERROR_PAY_FOR_ALL_NAVIGATION_TITLE,
        lines: [ERROR_PAY_FOR_ALL_NAVIGATION_QUESTION],
        type: 'question',
        options: {
          'showCancelButton': true,
          'confirmButtonText': 'aceptar',
          'cancelButtonText': 'volver'
        }
      });
      if (!swal.value) return;

      this.loadingProvider.present();
      await this.tableProvider.transactionPayAll(this.tableOpening, false);
      this.tableOpening.payingForAll = false;
      this.loadingProvider.dismiss();
      this.nav.pop();
    }
  }

  joinOptions(options) {
    return options.map(option => {
      return option.qty > 1 ? option.name + " x " + option.qty : option.name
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

  async onChangePaymentMethod() {
    this.loadingProvider.present();
    if (this.payMethod !== PaymentType.TARJETA) {
      this.discounts = [];
      this.fixedTip(0);
    } else {
      this.propina = this.propina || this.DEFAULT_TIP;
    }
    await this.calculateTotalToPay();
    this.loadingProvider.dismiss();
  }

  selectCashOrPos() {
    this.selectedCard = null;
    this.onChangePaymentMethod();
  }

  selectCreditCard() {
    this.payMethod = PaymentType.TARJETA;
    this.loadingDiscounts = true;
    this.onChangePaymentMethod();
  }
  dismiss() {
    this.hideLoader();
  }

  async getDiscounts() {
    try {      
      if (this.payMethod == PaymentType.TARJETA && this.selectedCard && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY) {
        this.discounts = await this.paymentProvider.getDiscounts(
          this.tableOpening.totalToPay, 
          this.selectedCard.FirstSixDigits, 
          this.store.id
        );
      } else {
        this.discounts = [];
      }
    } catch (e) {}

    this.tableOpening.discounts = this.discounts;
    this.loadingDiscounts = false;
  }

  resetTableOpeningTip() {
    if (this.tipoPropina === Enums.tipType.PERCENT) {
      this.tableOpening.tipAmount = null;
      this.tableOpening.tipPercentage = this.propina
    } else {
      this.tableOpening.tipPercentage = null;
      this.tableOpening.tipAmount = this.commonCodeProvider.roundNumberTwoDecimals(Number(this.propina));
    }
  }

  stopListeningToSubscription() {
    this.listenToSubscription = false;
  }
  resumeListeningToSubscription() {
    this.listenToSubscription = true;
  }

}
