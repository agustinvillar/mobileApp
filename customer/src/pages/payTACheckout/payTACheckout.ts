import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, ModalController } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CartProvider } from "../../providers/cart/cart";
import { CartPage } from '../cart/cart';
import { CloseTablePage } from '../closeTable/closeTable';
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { LoadingController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
import { OfferPage } from "../offer/offer";

@Component({
  selector: 'page-payTACheckout',
  templateUrl: 'payTACheckout.html'
})
export class PayTACheckoutPage {
  isEditing = false;
  address: any;
  storeName: any;
  table: any;
  user: User;
  tableOpening: TableOpening;
  totalToPay = 0;
  hideDetail = true;
  payMethod='';
  propina:any;
  totalToPayWithPropina=0;
  takeAwayHour: string;
  promotionalCode:any;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public userProvider: UserProvider, public tableProvider: TableProvider,public cartProvider: CartProvider,
              public loadingCtrl: LoadingController, public toastCtrl: ToastController, public modalCtrl: ModalController) {

              this.storeName = this.navParasm.get('storeName');
              this.takeAwayHour = this.navParasm.get('takeAwayHour');
              this.user = userProvider.getCurrentUser();
              this.calculateTotalToPay();
              this.totalToPayWithPropina = this.totalToPay;

              // tableProvider.setTableOpeningTotalToPay(this.tableOpening,this.totalToPay);
              this.propina = 10;
  }

  calculateTotalToPay(){
    return this.totalToPay = 0;
    // for(let i = 0; i < this.tableOpening.orders.length; i++){
    //   totalToPay= totalToPay + this.tableOpening.orders[i].items[0].subTotal;
    // }
    // return this.totalToPay = totalToPay;
  }

  feedback(store){
    this.nav.setRoot(ReviewStorePage, {store: store});
  }

  showDetail(){
    this.hideDetail = !this.hideDetail;
  }

  segmentChanged(){
    if (this.propina == 1){
      this.totalToPayWithPropina = this.totalToPay;
    }
    else{
      let auxNumb = (this.totalToPay * this.propina)/100;
      this.totalToPayWithPropina = this.totalToPay + auxNumb;
    }
  }

  closeTable(){
    this.segmentChanged();
    if (this.propina.length == 0|| this.propina == undefined) {
      // show alert
      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: 'Seleccione propina por favor',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }
    if (this.payMethod.length == 0|| this.payMethod == undefined) {
      // show alert
      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: 'Seleccione método de pago por favor',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }
    this.presentLoadingText();
    this.user.hasTableOpened = false;

    // this.tableProvider.setTableFree(this.store,this.tableOpening.tableNumber);
    // this.cartProvider.clearCart();
    // console.log('voy a cerrar el opening');
    // this.tableProvider.closeTableOpening(this.tableOpening);
    if (this.promotionalCode != undefined){
      this.removePromotionalCode();
    }
     this.presentPaymentConfirmation();
    // this.userProvider.update(this.user).then((x) => this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening}));
    //this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening});
    this.nav.setRoot(HomePage);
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
    let loading = this.loadingCtrl.create({
      content: 'Cerrando Mesa...'
    });

    loading.present();
    setTimeout(() => {
      loading.dismiss();
    }, 3000);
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

  removePromotionalCode(){
    if (this.promotionalCode != undefined){
      let newCuponArray = this.user.offerCupons.filter(e => e.code != this.promotionalCode.code);
      this.user.offerCupons = newCuponArray;
    }

  }

  setPromotionalCode(){
    let filterModal = this.modalCtrl.create(OfferPage,{fromCheckout: true});
    filterModal.onDidDismiss(data => {
      if (data != null){
        this.promotionalCode = data;
        console.log('codigo ', data);
      }
    });
    filterModal.present();
  }
}
