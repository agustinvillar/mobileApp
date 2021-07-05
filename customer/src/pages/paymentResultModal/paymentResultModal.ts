import { Component } from '@angular/core';
import { ViewController } from 'ionic-angular';
import { NavParams } from 'ionic-angular/navigation/nav-params';
import {
  PAYMENT_ACCEPTED_IMG,
  PAYMENT_REJECTED_IMG,
} from '../../providers/constants';

@Component({
  selector: 'page-paymentResultModal',
  templateUrl: 'paymentResultModal.html',
})
export class PaymentResultModalPage {
  public paymentAccepted: boolean;
  public imgUrl: string;

  constructor(private navParams: NavParams, private viewCtrl: ViewController) {
    this.paymentAccepted = this.navParams.get('paymentAccepted');
    this.imgUrl = this.paymentAccepted
      ? PAYMENT_ACCEPTED_IMG
      : PAYMENT_REJECTED_IMG;
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
