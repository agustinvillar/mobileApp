import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import { Payment } from "../../models/payment";
import { ModalReceiptDetailsPage } from '../modalReceiptDetails/modalReceiptDetails';
// import { OrderPage } from '../order/order';
import * as moment from 'moment';



/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalReceipts',
  templateUrl: 'modalReceipts.html',
})
export class ModalReceiptsPage {
  myPayments: Array<Payment>;

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController,public paymentProvider: PaymentProvider) {

                paymentProvider.all().subscribe(records => {
                  this.myPayments = records;
                  console.log(records);
                });


  }

  formatDate(date){
    return moment(date,"YYYY-MM-DD HH:mm").format("DD-MM-YYYY HH:mm");
  }
  seeReceipt(payment, opening){
    this.nav.push(ModalReceiptDetailsPage, {payment: payment});
  }


  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }


}
