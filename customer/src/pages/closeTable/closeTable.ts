import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CartPage } from '../cart/cart';
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import Swal from 'sweetalert2'


@Component({
  selector: 'page-closeTable',
  templateUrl: 'closeTable.html'
})
export class CloseTablePage {
  isEditing = false;
  address: any;
  store: any;
  table: any;
  user: User;
  tableOpening: TableOpening;
  totalToPay = 0;
  payMethod: any;
  consumption: boolean;
  paymentIsCredit: boolean = true;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public userProvider: UserProvider, public tableProvider: TableProvider) {
              this.tableOpening = this.navParasm.get('tableOpening');
              this.store = this.navParasm.get('store');
              this.consumption = this.navParasm.get('consumption');
              if (this.consumption && this.tableOpening.payMethod === 'efectivo'){
                this.paymentIsCredit = false;
              }

              // this.user = userProvider.getCurrentUser();
              // this.user.hasTableOpened = false;
              // this.calculateTotalToPay();
              //
              // userProvider.update(this.user);
              // tableProvider.setTableOpeningTotalToPay(this.tableOpening,this.totalToPay);
  }

  calculateTotalToPay(){
    let totalToPay = 0;
    for(let i = 0; i < this.tableOpening.orders.length; i++){
      if(this.tableOpening.orders[i].status=="servido")
      totalToPay= totalToPay + this.tableOpening.orders[i].items[0].subTotal;
    }
    return this.totalToPay = totalToPay;
  }

  feedback(store){
    this.nav.setRoot(ReviewStorePage, {store: store});
  }

  backToStart(){
    Swal({
      type: 'success',
      title: 'Gracias por usar Morfi!',
      showConfirmButton: false,
      timer: 1200
    });
    this.nav.setRoot(HomePage);
  }
}
