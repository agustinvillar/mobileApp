import { Component } from '@angular/core';
import { NavController, ViewController } from 'ionic-angular';
import { NavParams } from 'ionic-angular/navigation/nav-params';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import {
  PAYMENT_ACCEPTED_IMG,
  PAYMENT_REJECTED_IMG,
  PAYMENT_ACCEPTED_CASH_IMG,
  PAYMENT_REJECTED_CASH_IMG,
} from '../../providers/constants';
import { TableProvider } from '../../providers/table/table';
import { ReviewStorePage } from '../reviewStore/reviewStore';

@Component({
  selector: 'page-paymentResultModal',
  templateUrl: 'paymentResultModal.html',
})
export class PaymentResultModalPage {
  public cashPayment: boolean;
  public paymentAccepted: boolean;
  public imgUrl: string;
  public store: Store;
  public table: TableOpening;

  constructor(
    private nav: NavController,
    private navParams: NavParams,
    private viewCtrl: ViewController,
    private tableProvider: TableProvider
  ) {
    this.cashPayment = this.navParams.get('cash');
    this.paymentAccepted = this.navParams.get('paymentAccepted');
    this.store = this.navParams.get('store');
    this.table = this.tableProvider.getCurrentTableOpening();

    if (this.cashPayment) {
      this.imgUrl = this.paymentAccepted
        ? PAYMENT_ACCEPTED_CASH_IMG
        : PAYMENT_REJECTED_CASH_IMG;
    } else {
      this.imgUrl = this.paymentAccepted
        ? PAYMENT_ACCEPTED_IMG
        : PAYMENT_REJECTED_IMG;
    }
  }

  feedback() {
    this.nav.push(ReviewStorePage, {
      store: this.store,
      tableOpening: JSON.parse(JSON.stringify(this.table)),
    });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
