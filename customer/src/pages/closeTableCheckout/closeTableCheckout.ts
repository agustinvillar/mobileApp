import { LoadingProvider } from './../../providers/loading/loading';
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
import { LogProvider } from '../../providers/log/log';
declare let swal: any;
import { BookingProvider } from '../../providers/booking/booking';
import { BookingDebt } from '../../models/bookingDebt';
import { PayPage } from '../pay/pay';
import { GeneralProvider } from '../../providers/API/general/general';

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
  hideDetail: boolean;
  payMethod: 'TARJETA' | 'EFECTIVO';
  propina: any;
  extrasTotal: number = 0;
  propinaCalcuada: any;
  totalToPayWithPropina = 0;
  promotionalCode: any;
  discountAmmount: number = 0;
  rut: string;
  culteryPrice: number = 0;
  moroseDebt: MoroseDebt;
  bookingDebt: BookingDebt;
  debt: boolean;


  constructor(public nav: NavController, public navParasm: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public cartProvider: CartProvider, public toastCtrl: ToastController,
    public modalCtrl: ModalController, public paymentProvider: PaymentProvider, public orderProvider: OrderProvider,
    private storeProvider: StoreProvider, public bookingProvider: BookingProvider, private loading: LoadingProvider,
    private loadingCtrl: LoadingController, public generalProvider: GeneralProvider, public logProvider: LogProvider) {
    this.tableOpening = this.navParasm.get('tableOpening');
    this.tableFamily = this.navParasm.get('tableFamily');
    this.moroseDebt = this.navParasm.get('morose');
    let bookDebtArray = this.navParasm.get('bookDebt');
    this.user = userProvider.getCurrentUser();
    this.debt = this.moroseDebt || bookDebtArray;
    if (this.moroseDebt) {
      this.tableOpening = this.moroseDebt.tableOp;
      this.storeProvider.get(this.tableOpening.storeId).take(1).subscribe(sto => {
        this.store = sto;
      });
      this.debtSwal();
    }
    if (!this.moroseDebt && bookDebtArray) {

      this.bookingDebt = bookDebtArray[0];
      console.log(this.bookingDebt.debt);
      this.storeProvider.get(this.bookingDebt.storeId).take(1).subscribe(sto => {
        this.store = sto;
      });
      this.debtSwal();
    } else {
      this.store = this.navParasm.get('store');

      this.rut = "";
      if (this.store && this.store.cultery && this.store.culteryPrice > 0) {
        this.culteryPrice = Number(this.store.culteryPrice);
        this.tableOpening.culteryPricePerHead = this.culteryPrice;
      }
      this.propina = 10;
      this.extrasTotal = 0;
      this.calculateTotalToPay(this.tableOpening);
      this.segmentChanged();
    }
  }

  payWithCash() {
    this.paymentProvider.payWithCash(this.user.email, this.totalToPayWithPropina, this.store.id, 1)
      .then(paymentId => {
        this.closeTableAndGoHome(paymentId);
      }).catch(error => {
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:error,
            date: time,
            userId:this.user.id,
            page:"CloseTableCheckoutPage",
            function:"payWithCash L101",
            module:"mobileApp"
          }).then(a =>{
            this.generalProvider.logErrors().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
            this.generalProvider.sendErrorViaEmail().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
          });
        });
        this.loading.dismiss();
      });
  }

  payWithCreditCard() {
    const modal = this.modalCtrl.create(PayPage,
      {
        amount: this.totalToPayWithPropina,
        type: 1, //TableOpening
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
        this.closeTableAndGoHome(data.PaymentId);
      } else {
        Swal("Ups!", "No se ha podido realizar el pago", "error");
      }
    });
    modal.present();
  }

  closeTableAndGoHome(paymentId) {
    this.user.hasTableOpened = false;
    this.tableProvider.closeTableOpening(this.tableOpening, this.store)
      .then((res) => {
        this.paymentProvider.add(this.user, this.tableOpening, this.rut, null);
      })
      .then((res) => {
        this.nav.push(CloseTablePage, { store: this.store, tableOpening: this.tableOpening });
      })
      .then(() => {
        if (paymentId) {
          this.paymentProvider.updateFirebaseIdPayment(this.tableOpening.id, paymentId).then(response => {
            this.loading.dismiss();
          }).catch(error => {
            this.generalProvider.getServerIncremental().then(time =>{
              this.logProvider.addError({
                error:error,
                date: time,
                userId:this.user.id,
                page:"CloseTableCheckoutPage",
                function:"closeTableAndGoHome L170",
                module:"mobileApp"
              }).then(a =>{
                this.generalProvider.logErrors().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
                this.generalProvider.sendErrorViaEmail().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
              });
            });
            this.loading.dismiss();
          });
        }
      })
      .catch((err) => {
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:err,
            date: time,
            userId:this.user.id,
            page:"CloseTableCheckoutPage",
            function:"closeTableAndGoHome L202",
            module:"mobileApp"
          }).then(a =>{
            this.generalProvider.logErrors().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
            this.generalProvider.sendErrorViaEmail().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
          });
        });
        this.loading.dismiss();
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
      this.propinaCalcuada = this.totalToPay * (this.propina / 100);
      this.totalToPayWithPropina += this.propinaCalcuada;
    });
  }

  feedback(store) {
    this.nav.push(ReviewStorePage, { store: store });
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
      // show alert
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
    if (this.payMethod == undefined || this.payMethod.length == 0) {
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
    this.tableOpening.propina = (this.totalToPay * this.propina) / 100;
    this.tableOpening.totalToPay = this.totalToPayWithPropina;
    this.tableOpening.storeLogoImage = this.store.logoImage;

    if (this.payMethod == "EFECTIVO") {
      this.payWithCash();
    }
    else if (this.payMethod == 'TARJETA') {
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
      if (data.value != "" && Number(data.value)) {
        this.rut = data.value;
      } else {
        Swal({
          type: 'warning',
          title: 'El RUT ingresado no es válido',
          showCancelButton: true,
          showConfirmButton: true,
          reverseButtons: true,
          cancelButtonText: 'Cancelar',
          cancelButtonColor: '#f14c13',
          confirmButtonColor: '#4abdac',
          confirmButtonText: 'Continuar',
        });
      }
    });
  }

  payDebt() {
    if (this.payMethod == undefined || this.payMethod.length == 0) {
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
      return false;
    }
    else {
      this.tableOpening.payMethod = this.payMethod;
    }
    if (this.payMethod == 'EFECTIVO') {

      this.paymentProvider.payWithCash(this.user.email, this.moroseDebt.totalToPay, this.store.id, 2) //2 is debt
        .then(paymentId => {
          this.solveDebt();
        }).catch(error => {
          this.generalProvider.getServerIncremental().then(time =>{
            this.logProvider.addError({
              error:error,
              date: time,
              userId:this.user.id,
              page:"CloseTableCheckoutPage",
              function:"payDebt L433",
              module:"mobileApp"
            }).then(a =>{
              this.generalProvider.logErrors().then(res =>{
                if(res){
                  return true;
                }
                else{
                  return false;
                }
              });
              this.generalProvider.sendErrorViaEmail().then(res =>{
                if(res){
                  return true;
                }
                else{
                  return false;
                }
              });
            });
          });
          this.loading.dismiss();
        });
    } else if (this.payMethod == 'TARJETA') {
      const modal = this.modalCtrl.create(PayPage,
        {
          amount: this.moroseDebt.totalToPay,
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
          Swal("Ups!", "No se ha podido realizar el pago", "error");
        }
      });
      modal.present();
    }
    // this.paymentProvider.add(this.user, this.tableOpening, null, this.moroseDebt.totalToPay);
  }

  solveDebt() {
    this.userProvider.solveDebt(this.user);
    Swal({
      type: 'success',
      title: 'Deuda saldada!',
      html: 'Gracias por saldar su deuda',
      showConfirmButton: true,
    });
    this.nav.pop();
  }
  solveBookingDebt() {
    this.user.bookingDebt = this.user.bookingDebt.slice(1);
    this.userProvider.updateCustomerDebt(this.user);
    this.paymentProvider.addBookingDebt(this.user, this.bookingDebt.debt, this.bookingDebt.bookingId, this.payMethod);
    Swal({
      type: 'success',
      title: 'Deuda saldada!',
      html: 'Gracias por saldar su deuda',
      showConfirmButton: true,
    });
    this.nav.pop();
  }

  payBookingDebt() {
    if (this.payMethod == undefined || this.payMethod.length == 0) {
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
      return false;
    }

    if (this.payMethod == 'EFECTIVO') {

      this.paymentProvider.payWithCash(this.user.email, this.bookingDebt.debt, this.store.id, 2) //2 is debt
        .then(paymentId => {
          this.solveBookingDebt();
        }).catch(error => {
          this.generalProvider.getServerIncremental().then(time =>{
            this.logProvider.addError({
              error:error,
              date: time,
              userId:this.user.id,
              page:"CloseTableCheckoutPage",
              function:"payBookingDebt L533",
              module:"mobileApp"
            }).then(a =>{
              this.generalProvider.logErrors().then(res =>{
                if(res){
                  return true;
                }
                else{
                  return false;
                }
              });
              this.generalProvider.sendErrorViaEmail().then(res =>{
                if(res){
                  return true;
                }
                else{
                  return false;
                }
              });
            });
          });
          this.loading.dismiss();
        });
    } else if (this.payMethod == 'TARJETA') {
      const modal = this.modalCtrl.create(PayPage,
        {
          amount: this.bookingDebt.debt,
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
          this.solveBookingDebt();
        } else {
          Swal("Ups!", "No se ha podido realizar el pago", "error");
        }
      });
      modal.present();
    }
  }

  debtSwal() {
    let text = "El sistema detecto que no confirmo un pago previo, para seguir usando la aplicacion por favor salde su deuda";
    if (this.bookingDebt) {
      text = " El sistema detecto que no asistio a una reserva programada, en estos casos se cobra $150 por las primeras dos sillas y $150 mas por cada una mas que haya sido reservada.  "
    }
    Swal({
      title: '<strong>Pago pendiente</strong>',
      type: 'warning',
      html:
        text +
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
}
declare var kommunicate: any;