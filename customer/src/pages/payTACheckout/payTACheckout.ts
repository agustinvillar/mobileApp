import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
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
  propina=10;
  totalToPayWithPropina=0;
  takeAwayHour: string;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public userProvider: UserProvider, public tableProvider: TableProvider,public cartProvider: CartProvider,
              public loadingCtrl: LoadingController, public toastCtrl: ToastController) {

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
}
