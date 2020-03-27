import { Component } from '@angular/core';
import { NavController, ViewController } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import { Payment } from "../../models/payment";
import { ModalReceiptDetailsPage } from '../modalReceiptDetails/modalReceiptDetails';
import * as moment from 'moment';


@Component({
  selector: 'page-modalReceipts',
  templateUrl: 'modalReceipts.html',
})
export class ModalReceiptsPage {
  myPayments: Array<Payment>;

  constructor(
    public nav: NavController, public viewCtrl: ViewController, public paymentProvider: PaymentProvider
  ) {
    paymentProvider.all().subscribe(records => {
      this.myPayments = records;
    });
  }

  formatDate(date){
    return moment(date,"YYYY-MM-DD HH:mm").format("DD-MM-YYYY HH:mm");
  }
  seeReceipt(payment){
    this.nav.push(ModalReceiptDetailsPage, {payment: payment});
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
