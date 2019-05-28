import { Component } from '@angular/core';
import { NavController, AlertController, NavParams,ModalController } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { Extra } from "../../models/extra";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CartProvider } from "../../providers/cart/cart";
import { PaymentProvider } from "../../providers/payment/payment";
import { CartPage } from '../cart/cart';
import { CloseTablePage } from '../closeTable/closeTable';
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { LoadingController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
import { OfferPage } from "../offer/offer";
import Swal from 'sweetalert2'
declare let swal: any;

@Component({
  selector: 'page-closeTableCheckout',
  templateUrl: 'closeTableCheckout.html'
})
export class CloseTableCheckoutPage {
  isEditing = false;
  address: any;
  store: any;
  table: any;
  user: User;
  tableOpening: TableOpening;
  totalToPay = 0;
  hideDetail = true;
  payMethod ='';
  propina: any;
  extrasTotal: number = 0;
  propinaCalcuada: any;
  totalToPayWithPropina=0;
  promotionalCode:any;
  discountAmmount: number = 0;
  loading : any;
  rut: string;
  culteryPrice: number = 0;


  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public userProvider: UserProvider, public tableProvider: TableProvider,public cartProvider: CartProvider,
              public loadingCtrl: LoadingController, public toastCtrl: ToastController, public modalCtrl: ModalController,
            public paymentProvider: PaymentProvider) {
              this.tableOpening = this.navParasm.get('tableOpening');
              this.rut = "";
              this.store = this.navParasm.get('store');
              if(this.store.cultery && this.store.culteryPrice>0){
                this.culteryPrice = Number(this.store.culteryPrice);
                this.tableOpening.culteryPricePerHead = this.culteryPrice;
              }
              console.log("cubiertos",this.culteryPrice );
              console.log("cubiertos",this.store );
              this.propina = 10;
              this.extrasTotal= 0;
              this.user = userProvider.getCurrentUser();
              this.calculateTotalToPay();
              this.totalToPayWithPropina = this.totalToPay;
              this.propinaCalcuada = 0;
              this.segmentChanged();
              this.loading  = this.loadingCtrl.create({
                 content: 'Confirmando Pago...'
               });
  }

  calculateTotalToPay(){
    let totalToPay = 0;
    for(let i = 0; i < this.tableOpening.orders.length; i++){
      if (this.tableOpening.orders[i].items.length > 0 && this.tableOpening.orders[i].status=="servido"){
          totalToPay= totalToPay + this.tableOpening.orders[i].items[0].subTotal;
      }
    }
    if(this.tableOpening.extras){
      for(let extra of this.tableOpening.extras){
          this.extrasTotal+= Number(extra.price);
      }
    }
    this.totalToPay = totalToPay + this.culteryPrice * Number(this.tableOpening.guestQuantity);
  }

  feedback(store){
    this.nav.setRoot(ReviewStorePage, {store: store});
  }

  showDetail(){
    this.hideDetail = !this.hideDetail;
  }

  segmentChanged(){
    if (this.propina == 1){
      this.totalToPayWithPropina = this.totalToPay + this.extrasTotal;
      this.propinaCalcuada = 0;
    }
    else{
      let auxNumb = (this.totalToPay * this.propina)/100;
      auxNumb = Number(auxNumb.toFixed(2));
      this.propinaCalcuada = auxNumb;
      this.totalToPayWithPropina = this.totalToPay + auxNumb + this.extrasTotal;
    }
  }

  closeTable(){
    this.segmentChanged();
    if (this.propina.length == 0|| this.propina == undefined) {
      // show alert
        Swal({
      title: '<strong>Propina</strong>',
      type: 'warning',
      html:
        'Seleccione propina por favor.',
      showCloseButton: true,
      focusConfirm: false,
      confirmButtonText:'OK',
      confirmButtonColor: '#f14c13',
      });
      return false;
    }
    if (this.payMethod.length == 0|| this.payMethod == undefined) {
      // show alert
        Swal({
      title: '<strong>Pago</strong>',
      type: 'warning',
      html:
        'Seleccione método de pago por favor.',
      showCloseButton: true,
      focusConfirm: false,
      confirmButtonText:'OK',
      confirmButtonColor: '#f14c13',
      });
      return false;
    }
    else{
      this.tableOpening.payMethod = this.payMethod;
    }
    this.user.hasTableOpened = false;

    this.tableProvider.setTableFree(this.store,this.tableOpening.tableNumber);
    this.cartProvider.clearCart();

    //this.presentPaymentConfirmation();
    if (this.promotionalCode != undefined){
      this.tableOpening.discountAmmount = this.discountAmmount;
      this.tableOpening.subTotal = this.totalToPay + this.discountAmmount;
      this.tableOpening.offerCupon = this.promotionalCode;
      this.removePromotionalCode();
    }
    else{
      this.tableOpening.discountAmmount = 0;
      this.tableOpening.subTotal = this.totalToPay;
    }
    this.tableOpening.propina = (this.totalToPay * this.propina)/100;
    this.tableOpening.totalToPay = this.totalToPayWithPropina;
    this.tableOpening.storeLogoImage = this.store.logoImage;
    if (this.payMethod == "efectivo"){
      this.tableProvider.closeTableOpening(this.tableOpening)
      .then((res) => {
          (this.paymentProvider.add(this.user, this.tableOpening, this.rut));
      })
      .then((res) => {
          (this.userProvider.update(this.user));
      })
      .then((res) => {
          (this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening}));
      })
      .catch((err) => {
          console.log(err.message); // something bad happened
      });
    }
    else{

      this.presentLoadingText()
      .then((res) => {
        if(res!=null){
          (this.tableProvider.closeTableOpening(this.tableOpening));
        }
      })
      .then((res) => {
        if(res!=null){
          (this.paymentProvider.add(this.user, this.tableOpening));
        }

      })
      .then((res) => {
          (this.userProvider.update(this.user));
      })
      .then((res) => {
          if(res!=null){
            (this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening}));
          }
      })
      .catch((err) => {
          console.log(err.message); // something bad happened
      });
    }
  }

  backToStart(){
    this.nav.setRoot(HomePage);
  }

  presentPaymentConfirmation(){
    let toast = this.toastCtrl.create({
    message: "Tu pago ha sido confirmado!",
    duration: 2000,
    closeButtonText: "X"
  });
  toast.present();
  }

  presentLoadingText() {
    let mpResult;
    return Swal({
        title: "Confirmar Pago",
        text: "Si continua se generara costos en el metodo selecionado",
        type: "question",
        showCancelButton: true,
        confirmButtonColor: '#f14c13',
        confirmButtonText: "Confirmar Pago"
    })
    .then(isConfirm => {
      if (!isConfirm){
        return;
      }else{
        this.loading.present();
        //Cambiar por llamado a MercadoPago
        return fetch('https://itunes.apple.com/search?term=$terminator&entity=movie');
      } 
    })
    .then(results => {
      return results.json();
    })
    .then(json => {
      //ESto es de prueba. Cambiar por el resultado del llamado a MercadoPago
      mpResult = json.results[0];
      const movie = json.results[0];

      const name = movie.trackName;
      const imageURL = movie.artworkUrl100;

      Swal({
        type: 'success',
             title: 'Tu pago ha sido confirmado.',
             showConfirmButton: false,
             timer: 900
      });
      this.loading.dismiss();
      return json;
    })
    .catch(err => {
      if (err) {
        Swal("Ups!", "No se ha podido realizar el pago", "error");
        this.loading.dismiss();
        return err;
      } else {
        this.loading.dismiss();
        return err;
      }
    });
  }

  public saveCode(email: string): void {
    console.log('codigo valido', email);
    if (email =="123") {
      console.log('codigo valido', email);
    }
    else{
      console.log('codigo no valido, no guardo');
    }
  }

  public handleRefusalToSetEmail(dismissMethod: string): void {
    // dismissMethod can be 'cancel', 'overlay', 'close', and 'timer'
    // ... do something
  }

  setPromotionalCode(){
    let filterModal = this.modalCtrl.create(OfferPage,{fromCheckout: true});
    filterModal.onDidDismiss(data => {
      if (data != null){
        if (this.promotionalCode == undefined){
          this.promotionalCode = data;
          console.log('codigo ', this.promotionalCode);
          if (this.promotionalCode.discountNumber != 0){
            this.discountAmmount = this.promotionalCode.discountNumber;
            this.totalToPay = this.totalToPay-this.promotionalCode.discountNumber;
          }
          if (this.promotionalCode.discountPercent != 0){
            this.discountAmmount = ((this.totalToPay*this.promotionalCode.discountPercent)/100);
            this.totalToPay = this.totalToPay-this.discountAmmount;
          }
          if (this.totalToPay < 0){
            this.totalToPay = 0;
          }
          this.segmentChanged();
        }
      }
    });
    filterModal.present();
  }

  removePromotionalCode(){
    if (this.promotionalCode != undefined){
      this.promotionalCode.active = false;
     let newCuponArray = this.user.offerCupons.filter(e => e.code !== this.promotionalCode.code);	      this.userProvider.update(this.user);
    }
  }

  addRut(){
    Swal({
      title: 'Ingresar RUT',
      // html: "¿Desea crear una cuenta nueva?",
      input: 'text',
      showConfirmButton: true,
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Ingresar',
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13'
   }).then((data) => {
     if(data.value!="" && Number(data.value)){
       this.rut = data.value;
    }else{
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
}
