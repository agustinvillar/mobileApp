import { Component } from '@angular/core';
import { NavController, ViewController, MenuController } from 'ionic-angular';
import { NavParams } from 'ionic-angular/navigation/nav-params';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { ERROR_PAYMENT } from '../../providers/errors';
import {
  PAYMENT_ACCEPTED_IMG,
  PAYMENT_REJECTED_IMG,
  PAYMENT_ACCEPTED_CASH_IMG,
  PAYMENT_REJECTED_CASH_IMG,
  PAYMENT_ACCEPTED_EMPTY_IMG,
} from '../../providers/constants';
import { TableProvider } from '../../providers/table/table';
import { UserProvider } from '../../providers/user/user';
import { LandingPage } from '../landing/landing';
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { LogEvents, Views } from '../../providers/enums';

@Component({
  selector: 'page-paymentResult',
  templateUrl: 'paymentResult.html',
})
export class PaymentResultPage {
  public cashPayment: boolean;
  public noConsumption: boolean;
  public errorPayment: string; 
  public paymentAccepted: boolean;
  public imgUrl: string;
  public store: Store;
  public table: TableOpening;

  constructor(
    private nav: NavController,
    private navParams: NavParams,
    private viewCtrl: ViewController,
    public menuCtrl: MenuController,
    private tableProvider: TableProvider,
    private userProvider: UserProvider,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.table = this.tableProvider.getCurrentTableOpening();
    this.cashPayment = this.navParams.get('cash');
    this.errorPayment = this.navParams.get('error') || ERROR_PAYMENT;
    this.paymentAccepted = this.navParams.get('paymentAccepted');
    this.store = this.navParams.get('store');
    this.noConsumption = this.navParams.get('noConsumption');

    this.analyticsProvider.trackPage(Views.PAYMENT_RESULT);

    if (!this.store && this.nav.getPrevious() && this.nav.getPrevious().data) {
      this.store = this.nav.getPrevious().data.store;
    }

    if (this.noConsumption) {
      this.imgUrl = PAYMENT_ACCEPTED_EMPTY_IMG;
    } else if (this.cashPayment) {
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
  }

  closeTable() {
    this.tableProvider.stopSubscriptionToTableFamily();
    this.userProvider.removeCurrentFamilyFromUser();
    this.tableProvider.setFirsTimeHeard(true);
  }

  goHome() {
    this.menuCtrl.swipeEnable(false);
    this.analyticsProvider.logEvent(LogEvents.BACK_HOME);
    if (this.table) this.closeTable();
    this.nav.setRoot(LandingPage);
  }

  dismiss() {
    this.analyticsProvider.logEvent(LogEvents.ANOTHER_CREDIT_CARD);
    this.viewCtrl.dismiss();
  }
}
