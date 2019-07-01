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
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableOpeningRefMemory } from '../../models/tableOpeningFamilyRefMemory';
declare let swal: any;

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
  host:boolean;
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
  debt: number;
  culteryPrice: number = 0;


  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public userProvider: UserProvider, public tableProvider: TableProvider,public cartProvider: CartProvider,
              public loadingCtrl: LoadingController, public toastCtrl: ToastController, public modalCtrl: ModalController,
            public paymentProvider: PaymentProvider) {
              this.tableOpening = this.navParasm.get('tableOpening');
              this.tableFamily = this.navParasm.get('tableFamily');
              this.rut = "";
              this.store = this.navParasm.get('store');
              if(this.store.cultery && this.store.culteryPrice>0){
                this.culteryPrice = Number(this.store.culteryPrice);
                this.tableOpening.culteryPricePerHead = this.culteryPrice;
              }
              this.propina = 10;
              this.extrasTotal= 0;
              this.user = userProvider.getCurrentUser();
              this.calculateTotalToPay(this.tableOpening);

              this.totalToPayWithPropina = this.totalToPay;
              this.propinaCalcuada = 0;
              this.segmentChanged();
              this.loading  = this.loadingCtrl.create({
                 content: 'Confirmando Pago...'
               });
  }

  calculateTotalToPay(tableOpening){
    let totalToPay = 0;
    for(let i = 0; i < tableOpening.orders.length; i++){
      if (tableOpening.orders[i].items.length > 0 && tableOpening.orders[i].status=="servido"){
          totalToPay= totalToPay + tableOpening.orders[i].items[0].subTotal;
      }
    }
    if(tableOpening.extras){
      for(let extra of tableOpening.extras){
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
        if(this.user.debt!=0){
          Swal({
            title: '<strong>Deuda Encontrada</strong>',
            type: 'info',
            html:'Usted cuenta con una deuda pendiente de ' + this.user.debt + '$. De continuar se le cobrará el cargo antes mencionado'+
            '<br><br><div class="swalButtonContainer"><button id="btnCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
            '<button id="btnContinue" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar con el Pedido' + '</button><br></div>',
            showCancelButton: false,
            showConfirmButton: false,
          });
          let btn = document.getElementById("btnCancel");
          btn.addEventListener("click", (e:Event) => {
          Swal.close();
            this.user.hasTableOpened= false;
            this.tableProvider.closeTableOpening(this.tableOpening, this.store).then((res) => {
              this.userProvider.update(this.user).then((res) =>{
                this.nav.setRoot(HomePage);
              });
            });
          });
          let btn2 =document.getElementById("btnContinue");
          btn2.addEventListener("click", (e:Event) =>{
            this.user.hasTableOpened = false;
            this.user.debt=0;
            this.tableProvider.closeTableOpening(this.tableOpening, this.store)
            .then((res) => {
                (this.paymentProvider.add(this.user, this.tableOpening, this.rut, this.debt));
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
          });
      }
    else{
      this.user.hasTableOpened = false;
          this.tableProvider.closeTableOpening(this.tableOpening, this.store)
          .then((res) => {
              (this.paymentProvider.add(this.user, this.tableOpening, this.rut, this.debt));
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
  }
    else{
      if(this.user.debt!=0){
        Swal({
          title: '<strong>Deuda Encontrada</strong>',
          type: 'info',
          html:'Usted cuenta con una deuda pendiente de ' + this.user.debt + '$. De continuar se le cobrará el cargo antes mencionado'+
          '<br><br><div class="swalButtonContainer"><button id="btnCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnContinue" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar con el Pedido' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnCancel");
        btn.addEventListener("click", (e:Event) => {
          this.user.hasTableOpened= false;
          this.tableProvider.closeTableOpening(this.tableOpening, this.store).then((res) => {
            this.userProvider.update(this.user).then((res) =>{
              this.nav.push(HomePage);
            });
          });
        });
        let btn2 =document.getElementById("btnContinue");
        btn2.addEventListener("click", (e:Event) =>{
          Swal.close();
      this.presentLoadingText();
    });
    }
    else{
      this.presentLoadingText();
    }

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

  callPaymentResources(){
    return fetch('https://itunes.apple.com/search?term=$terminator&entity=movie');
  }

  presentLoadingText() {
    let mpResult;
    Swal({
        title: "Confirmar Pago",
        type: "question",
        html: 'Si continua se generara costos en el metodo selecionado '+
        '<br><br><div class="swalButtonContainer"><button id="btnConfirmPayCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnConfirmPayOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Confirmar Pago' + '</button><br></div>',
        showCancelButton: false,
        showConfirmButton: false,
    })
    let btn = document.getElementById("btnConfirmPayOk");
    btn.addEventListener("click", (e:Event) => {
      Swal.close();
      this.callPaymentResources().then(results => {
        return results.json();
        
      })
      .then(json => {
        //ESto es de prueba. Cambiar por el resultado del llamado a MercadoPago
        mpResult = json.results[0];
        const movie = json.results[0];
  
        const name = movie.trackName;
        const imageURL = movie.artworkUrl100;
        this.tableProvider.closeTableOpening(this.tableOpening, this.store);
          if(json!=null){
            (this.paymentProvider.add(this.user, this.tableOpening, this.rut, this.debt));
            (this.userProvider.update(this.user));

            Swal({
              type: 'success',
                   title: 'Tu pago ha sido confirmado.',
                   showConfirmButton: false,
                   timer: 900
            });
            (this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening}));
            this.loading.dismiss();
            return json;
          }else{
            Swal("Ups!", "No se ha podido realizar el pago", "error");
            this.loading.dismiss();
          }
        })
      })
    let btn2 = document.getElementById("btnConfirmPayCancel");
    btn2.addEventListener("click", (e:Event) => {
      Swal.close();
      return null;
    });
  }

  public saveCode(email: string): void {
    if (email =="123") {
    }
    else{
    }
  }

  public handleRefusalToSetEmail(dismissMethod: string): void {
    // dismissMethod can be 'cancel', 'overlay', 'close', and 'timer'
    // ... do something
  }

  setPromotionalCode(){
    let filterModal = this.modalCtrl.create(OfferPage,{fromCheckout: true});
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
      if (data != null){
          this.calculateTotalToPay(this.tableOpening)
          this.promotionalCode = data;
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
