import { LoadingProvider } from './../../providers/loading/loading';
import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, ModalController, Platform, Select } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CartProvider } from "../../providers/cart/cart";
import { PaymentProvider } from "../../providers/payment/payment";
import { CloseTablePage } from '../closeTable/closeTable';
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { TableOpening } from "../../models/tableOpening";
import { LoadingController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
import { OfferPage } from "../offer/offer";
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { MoroseDebt } from '../../models/moroseDebt';
import { StoreProvider } from '../../providers/store/store';
import { OrderProvider } from '../../providers/order/order';
import { LogProvider } from '../../providers/log/log';
import { PayPage } from '../pay/pay';
import { GeneralProvider } from '../../providers/API/general/general';
import { RUT_LENGTH } from "../../providers/constants";
import { Order } from '../../models/order';
import * as Enums from '../../providers/enums';
import { TokenizeCardPage } from '../tokenizeCard/tokenizeCard';
import swal from 'sweetalert2';
import { ErrorLog } from '../../models/ErrorLog';

@Component({
  selector: 'page-closeTableCheckout',
  templateUrl: 'closeTableCheckout.html'
})
export class CloseTableCheckoutPage {
  @ViewChild('selectPayMethod') select: Select;
  isEditing = false;
  address: any;
  store: any;
  user: User;
  tableOpening: TableOpening;
  tableFamily: TableOpeningFamily;
  ordersTaken: Array<Order>;
  host: boolean;
  totalToPay = 0;
  hideDetail: boolean;
  payMethod: Enums.PaymentType;
  propina: any;
  extrasTotal: number = 0;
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

  constructor(public nav: NavController, public navParasm: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public cartProvider: CartProvider, public toastCtrl: ToastController,
    public modalCtrl: ModalController, public paymentProvider: PaymentProvider, public orderProvider: OrderProvider,
    private storeProvider: StoreProvider, private loading: LoadingProvider,
    private loadingCtrl: LoadingController, public generalProvider: GeneralProvider, public logProvider: LogProvider,
    private platform: Platform) {
    platform.registerBackButtonAction(()=>{
      nav.pop();
    })
    

    this.moroseDebt = this.navParasm.get('morose');
    let bookDebtArray = this.navParasm.get('bookDebt');
    this.user = userProvider.getCurrentUser();
    this.tableFamily = this.navParasm.get('tableFamily');
    this.tableOpening = this.tableProvider.getTableOpeningFromFamily(this.tableFamily,this.user.id);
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
        });
      }
      this.rut = "";
      if (this.store && this.store.cultery && this.store.culteryPrice > 0) {
        this.culteryPrice = Number(this.store.culteryPrice);
        this.tableOpening.culteryPricePerHead = this.culteryPrice;
      }
      this.propina = 10;
      this.extrasTotal = 0;
      this.calculateTotalToPay(this.tableOpening);
      this.segmentChanged();
      if (this.tableOpening.confirmationCash) {
        this.loading.present('Esperando confirmación del restaurante ...');
        let subscription = this.tableProvider.getCurrentTableOpeningById(this.tableOpening.id).subscribe(res => {
          if (res.cashPaymentConfirmed) {
            subscription.unsubscribe();
            this.loading.dismiss()
            this.nav.push(CloseTablePage, { store: this.store, tableOpening: this.tableOpening });
          }
        });
      }
    }
    this.paymentProvider.getCards().then(cards => { this.cards = cards; });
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
    this.orderProvider.getOrdersForTable(this.tableFamily.id, this.user.id).then(res => {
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
        this.paymentProvider.updateFirebaseIdPayment(this.tableOpening.id, paymentId).then(res => {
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
        this.loading.dismiss();
      });
  }

  payWithCreditCard() {
    const modal = this.modalCtrl.create(PayPage,
      {
        amount: this.totalToPayWithPropina,
        type: 1, //TODO: use enum in here
        store: this.store,
        service: this.propinaCalcuada
      });

    modal.onDidDismiss(data => {
      if (data !== undefined && data.Payment === true) {
        Swal({
          type: 'success',
          title: 'Tu pago ha sido confirmado!',
          showConfirmButton: false,
          timer: 900
        });
        this.closeTableAndGoHome(data.PaymentId);
      } else {
        Swal("Ups!", "No se ha podido realizar el pago.", "error");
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
          this.paymentProvider.updateFirebaseIdPayment(this.tableOpening.id, paymentId).then(() => {
            this.loading.dismiss();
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
        this.loading.dismiss();
      });
  }

  calculateTotalToPay(tableOpening) {
    this.totalToPay = 0;
    this.ordersTaken = [];
    this.orderProvider.getOrdersForTable(this.tableFamily.id, this.user.id).then(to => {
      let tableo: any = to;
      for (let i = 0; i < tableo.orders.length; i++) {
        if (tableo.orders[i].items.length > 0 && this.orderTaken(tableo.orders[i])) {
          this.ordersTaken.push(tableo.orders[i]);
          this.totalToPay = this.totalToPay + tableo.orders[i].items[0].subTotal;
          this.totalToPayWithPropina = this.totalToPay;
        }
      }
      if (tableo.extras) {
        for (let extra of tableo.extras) {
          this.extrasTotal += Number(extra.price);
        }
      }
      if (this.moroseDebt) {
        this.totalToPay = this.totalToPay * (1 + (this.moroseDebt.overCharge / 100))
      } else {
        this.propinaCalcuada = this.totalToPay * (this.propina / 100);
        this.totalToPayWithPropina += this.propinaCalcuada;
      }
    });
  }

  feedback(store) {
    this.nav.setRoot(ReviewStorePage, { store: store });
  }

  showDetail() {
    this.hideDetail = !this.hideDetail;
  }

  segmentChanged() {
    let auxNumb = (this.totalToPay * this.propina) / 100;
    auxNumb = Number(auxNumb.toFixed(2));
    this.propinaCalcuada = auxNumb;
    this.totalToPayWithPropina = this.totalToPay + auxNumb + this.extrasTotal;
  }

  closeTable() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      swal({
        showConfirmButton: true,
        title: 'Atención!',
        html: 'Para continuar con el pago debe agregar una tarjeta.',
        type: 'warning'
      });
      return false;
    }

    this.segmentChanged();
    if (this.propina.length == 0 || this.propina == undefined) {
      // show alert
      Swal({
        title: '<strong>Servicio</strong>',
        type: 'warning',
        html:
          'Seleccione propina por favor.',
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText: 'OK',
        confirmButtonColor: '#f14c13',
      });
      this.loading.dismiss();
      return false;
    }
    if (this.payMethod == undefined) {
      // show alert
      Swal({
        title: '<strong>Pago</strong>',
        type: 'warning',
        html:
          'Seleccione método de pago por favor.',
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText: 'OK',
        confirmButtonColor: '#f14c13',
      });
      this.loading.dismiss();
      return false;
    }
    else {
      this.tableOpening.payMethod = this.payMethod.toString();
    }

    this.cartProvider.clearCart();

    if (this.promotionalCode != undefined) {
      this.tableOpening.discountAmmount = this.discountAmmount;
      this.tableOpening.subTotal = this.totalToPay + this.discountAmmount;
      this.tableOpening.offerCupon = this.promotionalCode;
      this.removePromotionalCode();
    }
    else {
      this.tableOpening.discountAmmount = 0;
      this.tableOpening.subTotal = this.totalToPay;
    }
    this.tableOpening.propina = (this.totalToPay * this.propina) / 100;
    this.tableOpening.totalToPay = this.totalToPayWithPropina;
    if (this.store) {
      this.tableOpening.storeLogoImage = this.store.logoImage;
    }
    this.cancelPendingOrders();
    if (this.payMethod == Enums.PaymentType.EFECTIVO) {
      this.loading.present('Esperando confirmación del restaurante ...');
      this.payWithCash();
    }
    else if (this.payMethod == Enums.PaymentType.TARJETA) {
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

  setPromotionalCode() {
    let filterModal = this.modalCtrl.create(OfferPage, { fromCheckout: true });
    filterModal.onDidDismiss(data => {
      if (data == "quitar") {
        let falsoCupon = {
          discountNumber: 0,
          discountPercent: 0
        }
        data = falsoCupon;
        this.discountAmmount = 0;
        this.calculateTotalToPay(this.tableOpening)
      }
      if (data != null) {
        this.calculateTotalToPay(this.tableOpening)
        this.promotionalCode = data;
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
        this.segmentChanged();
      }
    });
    filterModal.present();
  }

  removePromotionalCode() {
    if (this.promotionalCode != undefined) {
      this.promotionalCode.active = false;
      let newCuponArray = this.user.offerCupons.filter(e => e.code !== this.promotionalCode.code);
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

  blurEvent(ev){
    if(ev){
      this.platform.registerBackButtonAction(() =>{
        this.nav.pop();
      })
    }
  }
  addRut() {
    this.platform.registerBackButtonAction(()=>{
      Swal.close();
      this.platform.registerBackButtonAction(()=>{
        this.nav.pop();
      })
    });
    Swal({
      title: 'Ingresar RUT',
      input: 'text',
      showConfirmButton: true,
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13',
      allowOutsideClick: false
    }).then((data) => {
      if (!data.dismiss) {
        if (Number(data.value) && data.value.length === RUT_LENGTH) {
          this.rut = data.value;
        } else {
          this.platform.registerBackButtonAction(()=>{
            Swal.close();
          });
          Swal({
            type: 'warning',
            title: 'El RUT ingresado no es válido',
            showCancelButton: false,
            showConfirmButton: true,
            reverseButtons: true,
            cancelButtonColor: '#f14c13',
            confirmButtonColor: '#4abdac',
            confirmButtonText: 'Cerrar',
          }).then(() => {
            this.addRut();
            this.platform.registerBackButtonAction(()=>{
              this.nav.pop();
            })
          });
        }
      }
    });
  }

  payDebt() {

    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      swal({
        showConfirmButton: true,
        title: 'Atención!',
        html: 'Para continuar con el pago debe agregar una tarjeta.',
        type: 'warning'
      });
      return false;
    }
    if (this.payMethod == undefined) {
      // show alert
      Swal({
        title: '<strong>Pago</strong>',
        type: 'warning',
        html:
          'Seleccione método de pago por favor.',
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText: 'OK',
        confirmButtonColor: '#f14c13',
      });
      this.loading.dismiss();
      return false;
    }
    else {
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
          this.loading.dismiss();
        });
    } else if (this.payMethod == Enums.PaymentType.TARJETA) {
      const modal = this.modalCtrl.create(PayPage,
        {
          amount: this.totalToPay,
          type: 2, //Debt
          store: this.store
        });

      modal.onDidDismiss(data => {
        if (data !== undefined && data.Payment === true) {
          Swal({
            type: 'success',
            title: 'Tu pago ha sido confirmado.',
            showConfirmButton: false,
            timer: 900
          });
          this.solveDebt();
        } else {
          this.loading.dismiss();
          Swal("Ups!", "No se ha podido realizar el pago", "error");
        }
      });
      modal.present();
    }
  }

  solveDebt() {
    this.userProvider.solveDebt(this.user);
    Swal({
      type: 'success',
      title: 'Pago Confirmado!',
      html: 'Su deuda ha sido saldada.',
      showConfirmButton: true,
    });
    this.loading.dismiss();
    this.nav.pop();
  }
  solveBookingDebt(paymentId) {
    for (let debt of this.bookingDebt) {
      this.paymentProvider.addBookingDebt(this.user, debt.total, this.payMethod, paymentId);
    }
    this.user.bookingDebt = [];
    this.userProvider.updateCustomerDebt(this.user);
    Swal({
      type: 'success',
      title: 'Pago Confirmado!',
      html: 'Su deuda ha sido saldada.',
      showConfirmButton: true,
    });
    this.loading.dismiss();
    this.nav.pop();
  }

  payBookingDebt() {
    if (this.cards && this.payMethod == Enums.PaymentType.TARJETA && this.cards.length == 0) {
      swal({
        showConfirmButton: true,
        title: 'Atención!',
        html: 'Para continuar con el pago debe agregar una tarjeta.',
        type: 'warning'
      });
      return false;
    }
    if (this.payMethod == undefined) {
      // show alert
      Swal({
        title: '<strong>Pago</strong>',
        type: 'warning',
        html:
          'Seleccione método de pago por favor.',
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText: 'OK',
        confirmButtonColor: '#f14c13',
      });
      this.loading.dismiss();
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
          this.loading.dismiss();
        });
    } else if (this.payMethod == Enums.PaymentType.TARJETA) {
      const modal = this.modalCtrl.create(PayPage,
        {
          amount: this.totalDebt,
          type: 2, //TODO:use enums in here
        });
      modal.onDidDismiss(data => {
        if (data !== undefined && data.Payment === true) {
          Swal({
            type: 'success',
            title: 'Tu pago ha sido confirmado.',
            showConfirmButton: false,
            timer: 900
          });
          const paymentId = data.Payment.Id;
          this.solveBookingDebt(paymentId);
        } else {
          this.loading.dismiss();
          Swal("Ups!", "No se ha podido realizar el pago", "error");
        }
      });
      modal.present();
    }
  }

  debtSwal() {
    let text = "El sistema detectó que no confirmó un pago previo, para seguir usando la aplicación por favor salde su deuda";
    if (this.bookingDebt) {
      text = " El sistema detectó que no asistió a una reserva programada, por lo que se ha generado la multa correspondiente."
    }
    Swal({
      title: '<strong>Pago pendiente</strong>',
      type: 'warning',
      html:
        text +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Atención al usuario' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ok' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();

    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      this.goToLiveService()
      Swal.close();
    });

  }
  goToLiveService() {
    let loading = this.loadingCtrl.create({
      content: 'Cargando Servicio de Soporte',
    })
    loading.present().then(d => {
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

    });
    loading.dismiss();
  }

  addCard() {
    const modal = this.modalCtrl.create(TokenizeCardPage, { type: 2 });
    modal.present();
    modal.onDidDismiss(() => {
      this.paymentProvider.getCards().then(cards => this.cards = cards);
    });
  }
  ionViewWillLeave(){
    if(this.loading){
      this.loading.dismiss();
    }
  }
}
declare var kommunicate: any;
