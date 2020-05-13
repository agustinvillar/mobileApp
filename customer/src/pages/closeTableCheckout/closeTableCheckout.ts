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
import { ReviewStorePage } from '../reviewStore/reviewStore';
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


@Component({
  selector: 'page-closeTableCheckout',
  templateUrl: 'closeTableCheckout.html'
})
export class CloseTableCheckoutPage {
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
  propina: any;
  propinaCustom: any = '';
  tipoPropina: Enums.tipType = Enums.tipType.PERCENT;
  propinaCalcuada: any;
  totalToPayWithPropina = 0;
  promotionalCode: any;
  discountAmmount: number = 0;
  rut: string;
  culteryPrice: number = 0;
  moroseDebt: MoroseDebt;
  bookingDebt: any;
  totalDebt: number;
  debt: boolean;
  cards: any;
  showCards : boolean;

  constructor(public nav: NavController, public navParasm: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public cartProvider: CartProvider, public toastCtrl: ToastController,
    public modalCtrl: ModalController, public orderProvider: OrderProvider,
    private storeProvider: StoreProvider, private loading: LoadingProvider, private swalProvider: SwalProvider,
    public generalProvider: GeneralProvider, public logProvider: LogProvider, private platform: Platform,
    private paymentProvider: PaymentProvider
  ) {
    platform.registerBackButtonAction(()=>{
      nav.pop();
    })
    this.tableOpening = this.navParasm.get('tableOpening');
    this.tableFamily = this.navParasm.get('tableFamily');
    this.moroseDebt = this.navParasm.get('morose');
    let bookDebtArray = this.navParasm.get('bookDebt');
    this.user = userProvider.getCurrentUser();
    this.debt = this.moroseDebt || bookDebtArray;
    if (this.moroseDebt) {
      this.tableOpening = this.moroseDebt.tableOp;
      this.calculateTotalToPay(this.tableOpening);
      this.debtSwal();
    } else if (!this.moroseDebt && bookDebtArray) {
      this.totalDebt = 0;
      this.groupBookingDebtArrayByStore(bookDebtArray);
      this.getStoreNames();
      this.debtSwal();
    } else {
      this.store = this.navParasm.get('store');
      if (!this.store) {
        this.storeProvider.get(this.tableOpening.storeId).take(1).subscribe(sto => {
          this.store = sto;
          this.showCards = this.store != null && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY;
        });
      } else {
        this.showCards = this.store != null && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY;
      }
      this.rut = "";
      if (this.store && this.store.culteryPrice && this.store.culteryPrice > 0) {
        this.culteryPrice = Number(this.store.culteryPrice);
        this.tableOpening.culteryPricePerHead = this.culteryPrice;
      }
      this.propina = 10;
      this.calculateTotalToPay(this.tableOpening);
      this.calculateTip();
      if (this.tableOpening.confirmationCash) {
        this.loading.present('Esperando confirmación del restaurante ...', false);
        let subscription = this.tableProvider.getCurrentTableOpeningById(this.tableOpening.id).subscribe(res => {
          if (res.cashPaymentConfirmed) {
            subscription.unsubscribe();
            this.hideLoader();
            this.nav.push(CloseTablePage, { store: this.store, tableOpening: this.tableOpening });
          }
        });
      }
    }
    this.paymentProvider.getCards(this.store).then(cards => { this.cards = cards; });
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

  cancelPendingOrders() {
    this.tableOpening.orders = [];
    let cancelSource;
    this.orderProvider.getOrdersForTable(this.tableOpening).then(res => {
      for (let order of this.tableOpening.orders) {
        cancelSource = Enums.cancelSource.pending;
        if (order.status == Enums.orderStatus.Preparando || order.status == Enums.orderStatus.Pendiente) {
          cancelSource = Enums.cancelSource.system
          this.orderProvider.updateStatus(order.id, Enums.orderStatus.Cancelado, cancelSource);
        }
      }
    });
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
    this.paymentProvider.payWithCash(this.user.email, this.totalToPayWithPropina, this.store.id, 1, this.propinaCalcuada)
      .then(paymentId => {
        this.paymentProvider.setEntityToPayment(this.tableOpening.id, paymentId).then(res => {
          this.tableProvider.setTableOpeningFamilyConfirmationCash(this.tableOpening.id, this.tableFamily.id);
        });
      }).catch(e => {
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
        this.hideLoader();
      });
  }

  payWithCreditCard() {
    const paymentPage = this.paymentProvider.getPaymentPage(this.store);
    const modal = this.modalCtrl.create(paymentPage,
      {
        amount: this.totalToPayWithPropina,
        type: 1, //TODO: use enum in here
        store: this.store,
        service: this.propinaCalcuada
      });

    modal.onDidDismiss(data => {
      if (data !== undefined && data.Payment === true) {
        this.swalPaymentApproved();
        this.closeTableAndGoHome(data.PaymentId);
      } else {
        this.swalPaymentDeclined();   
      }
    });
    modal.present();
  }

  closeTableAndGoHome(paymentId) {
    this.tableProvider.closeTableOpening(this.tableOpening, this.store)
      .then((res) => {
        this.paymentProvider.add(this.user, this.tableOpening, this.rut, null, paymentId);
      })
      .then((res) => {
        this.nav.push(CloseTablePage, { store: this.store, tableOpening: this.tableOpening });
      })
      .then(() => {
        if (paymentId) {
          this.paymentProvider.setEntityToPayment(this.tableOpening.id, paymentId).then(() => {
            this.hideLoader();
          }).catch(e => {
            const error: ErrorLog = {
              error: JSON.stringify(e),
              userId: this.user.email,
              page: "CloseTableCheckoutPage",
              function: "closeTableAndGoHome L162",
              module: "mobileApp"
            }
            this.logProvider.addError(error)
            this.logProvider.logErrors(error);
            this.logProvider.sendErrorViaEmail(error);
          });
        }
      })
      .catch((e) => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CloseTableCheckoutPage",
          function: "closeTableAndGoHome L186",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
        this.hideLoader();
      });
  }

  calculateTotalToPay(tableOpening) {
    this.totalToPay = 0;
    this.ordersTaken = [];
    this.orderProvider.getOrdersForTable(tableOpening).then(to => {
      let tableo: any = to;
      for (let i = 0; i < tableo.orders.length; i++) {
        if (tableo.orders[i].items.length > 0 && this.orderTaken(tableo.orders[i])) {
          this.ordersTaken.push(tableo.orders[i]);
          this.totalToPay = this.totalToPay + tableo.orders[i].items[0].subTotal;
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
    });
  }

  feedback(store) {
    this.nav.setRoot(ReviewStorePage, { store: store });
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

    this.cartProvider.clearCart();

    if (this.promotionalCode != undefined) {
      this.tableOpening.discountAmmount = this.discountAmmount;
      this.tableOpening.subTotal = this.totalToPay + this.discountAmmount;
      this.tableOpening.offerCupon = this.promotionalCode;
      this.markCodeAsUsed();
    } else {
      this.tableOpening.discountAmmount = 0;
      this.tableOpening.subTotal = this.totalToPay;
    }
    this.tableOpening.propina = this.propinaCalcuada;
    this.tableOpening.totalToPay = this.totalToPayWithPropina;
    if (this.store) {
      this.tableOpening.storeLogoImage = this.store.logoImage;
    }
    this.cancelPendingOrders();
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
      this.calculateTotalToPay(this.tableOpening);            
    }
  }

  unsetPromoCode() {
    this.promotionalCode = null;
    this.discountAmmount = 0;
    this.calculateTotalToPay(this.tableOpening);
  }

  markCodeAsUsed() {
    if (this.promotionalCode != undefined) {
      this.promotionalCode.active = false;
      this.user.offerCupons.filter(e => e.code !== this.promotionalCode.code);
      this.userProvider.updateOfferCupons(this.user);
    }
  }

  ionViewDidLoad(){
    let selectTable = document.getElementById('selectPayMethod') as HTMLSelectElement;
    selectTable.addEventListener('click', (ev)=>{
      this.platform.registerBackButtonAction(() =>{
        this.select.close();
      });
    });
  }

  payDebt() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      this.swalAddCard();
      return false;
    }
    if (this.payMethod == undefined) {
      this.swalSelectPaymentMethod();
      this.hideLoader();
      return false;
    } else {
      this.tableOpening.payMethod = this.payMethod.toString();
    }
    if (this.payMethod == Enums.PaymentType.EFECTIVO) {
      this.loading.present('Cerrando mesa ...');
      this.paymentProvider.payWithCash(this.user.email, this.totalToPay, this.store.id, 2, this.propinaCalcuada) //2 is debt
        .then(paymentId => {
          this.solveDebt();
        }).catch(e => {
          const error: ErrorLog = {
            error: JSON.stringify(e),
            userId: this.user.email,
            page: "CloseTableCheckoutPage",
            function: "payDebt L409",
            module: "mobileApp"
          }
          this.logProvider.addError(error)
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
          this.hideLoader();
        });
    } else if (this.payMethod == Enums.PaymentType.TARJETA) {
      const paymentPage = this.paymentProvider.getPaymentPage(this.store);
      const modal = this.modalCtrl.create(paymentPage,
        {
          amount: this.totalToPay,
          type: 2, //Debt
          store: this.store
        });

      modal.onDidDismiss(data => {
        if (data !== undefined && data.Payment === true) {
          this.swalPaymentApproved();
          this.solveDebt();
        } else {
          this.hideLoader();
          this.swalPaymentDeclined();
        }
      });
      modal.present();
    }
  }

  solveDebt() {
    this.userProvider.solveDebt(this.user);
    this.swalDebtCleared();
    this.hideLoader();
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
    this.nav.pop();
  }

  payBookingDebt() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      this.swalAddCard();  
      return false;
    }
    if (this.payMethod == undefined) {
      this.swalSelectPaymentMethod();
      this.hideLoader();
      return false;
    }
    if (this.payMethod == Enums.PaymentType.EFECTIVO) {
      this.loading.present('Cerrando mesa ...');
      this.paymentProvider.payDebtWithCash(this.bookingDebt) //2 is debt
        .then(paymentId => {
          this.solveBookingDebt(paymentId);
        }).catch(e => {
          const error: ErrorLog = {
            error: JSON.stringify(e),
            userId: this.user.email,
            page: "CloseTableCheckoutPage",
            function: "payBookingDebt L501",
            module: "mobileApp"
          }
          this.logProvider.addError(error)
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
          this.hideLoader();
        });
    } else if (this.payMethod == Enums.PaymentType.TARJETA) {
      const paymentPage = this.paymentProvider.getPaymentPage(this.store);
      const modal = this.modalCtrl.create(paymentPage,
        {
          amount: this.totalDebt,
          type: 2, //TODO:use enums in here
        });
      modal.onDidDismiss(data => {
        if (data !== undefined && data.Payment === true) {
          this.swalPaymentApproved();
          const paymentId = data.Payment.Id;
          this.solveBookingDebt(paymentId);
        } else {
          this.hideLoader();
          this.swalPaymentDeclined();
        }
      });
      modal.present();
    }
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

  addCard() {
    const addCardPage = this.paymentProvider.getAddCardPage(this.store);
    const modal = this.modalCtrl.create(addCardPage, {store : this.store});
    modal.present();
    modal.onDidDismiss(data => { if (data && data.cards) this.cards = data.cards });
  }

  swalPaymentDeclined() {
    this.swalProvider.showInfo('No se ha podido realizar el pago', 'error');
  }
  swalPaymentApproved() {
    this.swalProvider.showInfo('¡Tu pago ha sido confirmado!', 'success', 2000, false, false);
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

  ionViewWillLeave(){
    this.hideLoader();
  }
  hideLoader() {
    this.loading.dismiss();
  }
}
declare var kommunicate: any;
