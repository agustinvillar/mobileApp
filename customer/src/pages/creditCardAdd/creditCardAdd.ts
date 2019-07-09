import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { TableOpening } from "../../models/tableOpening";

@Component({
  selector: 'page-creditCardAdd',
  templateUrl: 'creditCardAdd.html'
})
export class CreditCardAddPage {
  isEditing = false;
  address: any;
  store: any;
  table: any;
  user: User;
  tableOpening: TableOpening;
  totalToPay = 0;
  cardNumber: number;
  cardOwner: string;
  cardExpires: string;
  cardCCV: number;
  isFlipped: boolean = false;

  constructor(public nav: NavController, public navParasm: NavParams) {
              this.tableOpening = this.navParasm.get('tableOpening');
              this.store = this.navParasm.get('store');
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
      totalToPay= totalToPay + this.tableOpening.orders[i].items[0].subTotal;
    }
    return this.totalToPay = totalToPay;
  }

  feedback(store){
    this.nav.setRoot(ReviewStorePage, {store: store});
  }

  backToStart(){
    this.nav.setRoot(HomePage);
  }

  changeSide(){
    this.isFlipped = !this.isFlipped;
  }

  handleBackFocus(){
    if (!this.isFlipped) {
      this.changeSide();
    }   }

  handleFrontFocus(){
    if (this.isFlipped) {
      this.changeSide();
    }
  }

  handleSubmit(){
    console.log('submit not implemented');
  }

}
