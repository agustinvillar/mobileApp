import { Component } from '@angular/core';
import { NavController, ViewController, Platform } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import { Payment } from "../../models/payment";
import { ModalReceiptDetailsPage } from '../modalReceiptDetails/modalReceiptDetails';
import * as moment from 'moment';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { LandingPage } from '../landing/landing';


@Component({
  selector: 'page-modalReceipts',
  templateUrl: 'modalReceipts.html',
})
export class ModalReceiptsPage {
  myPayments: Array<Payment>;
  subscription:Subscription;

  constructor(
    public nav: NavController, public viewCtrl: ViewController, public paymentProvider: PaymentProvider,
    public platform: Platform, public loadingProvider: LoadingProvider
  ) {
    platform.registerBackButtonAction(() =>{
      if(this.nav.canGoBack()){
        this.nav.pop();
      }else{
        this.nav.setRoot(LandingPage)
      }
    });
    this.myPayments = paymentProvider.getAll();
    this.orderPayments();
  }

  orderPayments(){
    this.myPayments = this.myPayments.sort(function(a, b) {
      if (moment(a.paymentDate) < moment(b.paymentDate)) { return 1 }
      if (moment(a.paymentDate) > moment(b.paymentDate)) { return -1 }
      return 0;
    })
  }

  getOpening(payment: Payment) {
    return payment.tableOpening ? payment.tableOpening : payment.taOpening;
  }

  getDate(date: string){
    return moment(date).format("DD/MM/YYYY");
  }
  getTime(date: string){
    return moment(date).format("HH:mm");
  }
  seeReceipt(payment: Payment){
    this.nav.push(ModalReceiptDetailsPage, {payment: payment});
  }
  dismiss() {
    this.viewCtrl.dismiss();
  }

}
