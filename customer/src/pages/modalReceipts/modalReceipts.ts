import { Component } from '@angular/core';
import { NavController, ViewController, Platform } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import { Payment } from "../../models/payment";
import { ModalReceiptDetailsPage } from '../modalReceiptDetails/modalReceiptDetails';
import * as moment from 'moment';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';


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
    this.loadingProvider.present();
    platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
    this.subscription = paymentProvider.all().subscribe(records => {
      this.myPayments = records;
      this.loadingProvider.dismiss();
    });
  }

  getOpening(payment: Payment) {
    return payment.tableOpening ? payment.tableOpening : payment.taOpening;
  }

  getDate(date: string){
    return moment(date,"YYYY-MM-DD HH:mm").format("DD/MM/YYYY");
  }
  getTime(date: string){
    return moment(date,"YYYY-MM-DD HH:mm").format("HH:mm");
  }
  seeReceipt(payment: Payment){
    this.nav.push(ModalReceiptDetailsPage, {payment: payment});
  }

  dismiss() {
    this.viewCtrl.dismiss();
    if (this.subscription)  this.subscription.unsubscribe();
  }

}
