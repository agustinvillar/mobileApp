import { Component } from '@angular/core';
import { NavController, ViewController, Platform } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import { Payment } from "../../models/payment";
import { ModalReceiptDetailsPage } from '../modalReceiptDetails/modalReceiptDetails';
import * as moment from 'moment';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { LandingPage } from '../landing/landing';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { PricesProvider } from '../../providers/prices/prices';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views } from '../../providers/enums';


@Component({
  selector: 'page-modalReceipts',
  templateUrl: 'modalReceipts.html',
})
export class ModalReceiptsPage {
  myPayments: Array<Payment>;
  paymentsToShow: Array<Payment>;
  subscription: Subscription;

  constructor(
    public nav: NavController, public viewCtrl: ViewController, public paymentProvider: PaymentProvider,
    public platform: Platform, public loadingProvider: LoadingProvider, public commonProvider:CommonCodeProvider,
    public priceServ: PricesProvider, public analyticsProvider: AnalyticsProvider

  ) {
    this.analyticsProvider.trackPage(Views.DETAIL_RECEIPT);
    platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      } else {
        this.nav.setRoot(LandingPage)
      }
    });

  }

  ionViewWillEnter() {
    this.myPayments = this.paymentProvider.getAll();
    this.myPayments.sort((p1, p2) => {
      const dateP1 = moment(p1.paymentDate);
      const dateP2 = moment(p2.paymentDate);
      if (dateP1.isAfter(dateP2))
        return -1;
      else if (dateP1.isBefore(dateP2))
        return 1
      else
        return 0;
    });
    this.paymentsToShow = this.commonProvider.cloneArray(this.myPayments).slice(0, this.myPayments.length > 10 ? 10 : this.myPayments.length);
  }
  ionViewDidEnter() {
    this.loadingProvider.dismiss();
  }

  getOpening(payment: Payment) {
    return payment.tableOpening ? payment.tableOpening : payment.taOpening;
  }

  getDate(date) {
    return moment(date).format("DD/MM/YYYY");
  }
  getTime(date) {
    return moment(date).format("HH:mm");
  }
  seeReceipt(payment: Payment) {
    this.nav.push(ModalReceiptDetailsPage, { payment: payment });
  }
  dismiss() {
    this.viewCtrl.dismiss();
  }

  doInfinite(infiniteScroll) {
    setTimeout(() => {
      let paymentsToShowLength = this.paymentsToShow.length;
      let myPaymentsLength = this.myPayments.length;
      this.paymentsToShow = this.commonProvider.cloneArray(this.myPayments).slice(0, myPaymentsLength > (paymentsToShowLength + 10) ? (paymentsToShowLength + 10) : myPaymentsLength) 
      infiniteScroll.complete();
    }, 500);
  }

}
