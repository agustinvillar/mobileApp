import { PayPage } from './../pay/pay';
import { Action, TokenizeCardPage } from '../tokenizeCard/tokenizeCard';
import { Component } from '@angular/core';
import { NavController, NavParams, ModalController } from 'ionic-angular';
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
import { BookingProvider } from '../../providers/booking/booking';

@Component({
  selector: 'page-closeTableCheckout',
  templateUrl: 'closeTableCheckout.html'
})
export class CloseTableCheckoutPage {
  isEditing = false;
  address: any;
  store: any;
  user: User;
  tableOpening: TableOpening;
  tableFamily: TableOpeningFamily;
  host: boolean;
  totalToPay = 0;
  hideDetail;
  payMethod = '';
  propina: any;
  extrasTotal: number = 0;
  propinaCalcuada: any;
  totalToPayWithPropina = 0;
  promotionalCode: any;
  discountAmmount: number = 0;
  loading: any;
  rut: string;
  culteryPrice: number = 0;
  debt: MoroseDebt;


  constructor(public nav: NavController, public navParasm: NavParams,
    public userProvider: UserProvider, public tableProvider: TableProvider, public cartProvider: CartProvider,
    public loadingCtrl: LoadingController, public toastCtrl: ToastController, public modalCtrl: ModalController,
    public paymentProvider: PaymentProvider, public orderProvider: OrderProvider, private storeProvider: StoreProvider,
    public bookingProvider: BookingProvider) {

    this.tableOpening = this.navParasm.get('tableOpening');
    this.tableFamily = this.navParasm.get('tableFamily');
    this.debt = this.navParasm.get('morose');
    if (this.debt) {
      this.tableOpening = this.debt.tableOp;
      this.storeProvider.get(this.tableOpening.storeId).take(1).subscribe(sto => {
        this.store = sto;
      });
      this.debtSwal();
    } else {
      this.store = this.navParasm.get('store');
    }
    this.rut = "";
    if (this.store && this.store.cultery && this.store.culteryPrice > 0) {
      this.culteryPrice = Number(this.store.culteryPrice);
      this.tableOpening.culteryPricePerHead = this.culteryPrice;
    }
    this.propina = 10;
    this.extrasTotal = 0;
    this.user = userProvider.getCurrentUser();
    this.calculateTotalToPay(this.tableOpening);
    this.totalToPayWithPropina = this.totalToPay;
    this.loading = this.loadingCtrl.create({
      content: 'Confirmando Pago...'
    });
  }

  calculateTotalToPay(tableOpening) {
    this.totalToPay = 0;
    this.orderProvider.getOrdersForTable(tableOpening).then(to => {
      let tableo: any = to;
      for (let i = 0; i < tableo.orders.length; i++) {
        if (tableo.orders[i].items.length > 0 && tableo.orders[i].status == "servido") {
          this.totalToPay = this.totalToPay + tableo.orders[i].items[0].subTotal;
          this.totalToPayWithPropina = this.totalToPay;
        }
      }
      if (tableo.extras) {
        for (let extra of tableo.extras) {
          this.extrasTotal += Number(extra.price);
        }
      }
      this.propinaCalcuada = 0;
      this.segmentChanged();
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
    this.segmentChanged();
    if (this.propina.length == 0 || this.propina == undefined) {
      Swal({
        title: '<strong>Propina</strong>',
        type: 'warning',
        html:
          'Seleccione propina por favor.',
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText: 'OK',
        confirmButtonColor: '#f14c13',
      });
      return false;
    }
    if (this.payMethod.length == 0 || this.payMethod == undefined) {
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
      return false;
    }
    else {
      this.tableOpening.payMethod = this.payMethod;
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
    this.loadingCtrl.create({
      content: 'Cerrando Mesa...',
      duration: 2000,
      dismissOnPageChange: true
    });
    this.loading.present();
    this.tableOpening.propina = (this.totalToPay * this.propina) / 100;
    this.tableOpening.totalToPay = this.totalToPayWithPropina;
    this.tableOpening.storeLogoImage = this.store.logoImage;

    if (this.payMethod == 'efectivo') {
      this.payWithCash();
    }
    else if (this.payMethod == 'credito') {
      this.payWithCreditCard();
    }
    this.loading.dismiss();
  }

  backToStart() {
    this.nav.setRoot(HomePage);
  }

  presentPaymentConfirmation() {
    let toast = this.toastCtrl.create({
      message: "Tu pago ha sido confirmado!",
      duration: 2000,
      closeButtonText: "X"
    });
    toast.present();
  }

  closeTableAndGoHome(paymentId?) {
    this.user.hasTableOpened = false;
    this.tableProvider.closeTableOpening(this.tableOpening, this.store)
      .then(() => {
        this.paymentProvider.add(this.user, this.tableOpening, this.rut, null);
        this.nav.setRoot(CloseTablePage, { store: this.store, tableOpening: this.tableOpening });
      })
      .then(() => {
        if (paymentId) {
          this.paymentProvider.updateFirebaseIdPayment(this.tableOpening.id, paymentId).then(response => {
            console.log(response);
          }).catch(error => {
            console.log(error);
          });
        }
      })
      .catch(err => {
        console.log(err.message);
      });
  }

  payWithCash() {
    //TODO TERMINAR EL PAGO EN EFECTIVO
    // this.paymentProvider.payTableOpening(this.tableOpening.id, this.store.id, undefined, this.tableOpening.offerCupon, this.propina, undefined, this.user.email, 1, false).then(response => {
    //   this.closeTableAndGoHome();
    // }).catch(error => {
    //   Swal('Error', 'Ocurrió un error, por favor intentelo nuevamente.', 'error');
    // });
  }

  payWithCreditCard() {
    this.loading.dismiss();
    const modal = this.modalCtrl.create(PayPage,
      {
        amount: this.totalToPay,
        type: 1, //TableOpening
        store: this.store
      });

    modal.onDidDismiss(data => {
      console.log(data);
      if (data !== undefined && data.Payment === true) {
        Swal({
          type: 'success',
          title: 'Tu pago ha sido confirmado.',
          showConfirmButton: false,
          timer: 900
        });
        this.closeTableAndGoHome(data.PaymentId);
      } else {
        Swal("Ups!", "No se ha podido realizar el pago", "error");
      }
    });

    modal.present();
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

  addRut() {
    Swal({
      title: 'Ingresar RUT',
      input: 'text',
      showConfirmButton: true,
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Ingresar',
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13'
    }).then((data) => {
      if (Number(data.value)) {
        this.rut = data.value;
      } else if (data.value === '') {
        Swal({
          type: 'warning',
          title: 'El RUT ingresado no es válido',
          showConfirmButton: true,
          reverseButtons: true,
          confirmButtonColor: '#4abdac',
          confirmButtonText: 'Ok',
        });
      }
    });
  }

  payDebt() {
    if (this.payMethod.length == 0 || this.payMethod == undefined) {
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
      return false;
    }
    else {
      this.tableOpening.payMethod = this.payMethod;
    }
    this.paymentProvider.add(this.user, this.tableOpening, null, this.debt.totalToPay);
    this.userProvider.solveDebt(this.user);
    Swal({
      type: 'success',
      title: 'Deuda saldada!',
      html: 'Gracias por saldar su deuda',
      showConfirmButton: true,
    });
  }

  debtSwal() {
    Swal({
      title: '<strong>Pago pendiente</strong>',
      type: 'warning',
      html:
        'El sistema detecto que no confirmo un pago previo, para seguir usando la aplicacion por favor salde su deuda' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Contactar servicio de usuario' + '</button>' +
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
      Swal.close();
    });
  }
}
