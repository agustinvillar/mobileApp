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
import { UserProvider } from '../../providers/user/user';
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
    private tableProvider: TableProvider,
    public userProvider: UserProvider
  ) {
    this.table = this.tableProvider.getCurrentTableOpening();
    this.cashPayment = this.navParams.get('cash');
    this.paymentAccepted = this.navParams.get('paymentAccepted');
    this.store = this.navParams.get('store');

    if (!this.store && this.nav.getPrevious() && this.nav.getPrevious().data) {
      this.store = this.nav.getPrevious().data.store;
    }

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

  async feedback() {
    await this.nav.push(ReviewStorePage, {
      store: this.store,
      tableOpening: JSON.parse(JSON.stringify(this.table)),
    });
    this.setClosedTableQuestion();
  }

  setClosedTableQuestion() {
    this.tableProvider.stopSubscriptionToTableFamily();
    this.userProvider.removeCurrentFamilyFromUser();
    this.tableProvider.setFirsTimeHeard(true);
  }

  closeTable() {
    this.setClosedTableQuestion();
    this.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
