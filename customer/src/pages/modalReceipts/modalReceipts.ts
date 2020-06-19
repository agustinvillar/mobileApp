import { Component } from '@angular/core';
import { NavController, ViewController, Platform } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import { Payment } from "../../models/payment";
import * as moment from 'moment';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { MOBILE_PAGES } from '../../providers/constants';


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
      this.nav.pop();
    })
    this.myPayments = paymentProvider.getAll();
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
    this.nav.push(MOBILE_PAGES.MODAL_RECEIPT_DETAILS_PAGE, {payment: payment});
  }
  dismiss() {
    this.viewCtrl.dismiss();
  }

}
