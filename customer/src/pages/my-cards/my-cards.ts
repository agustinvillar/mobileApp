import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { PaymentProvider } from './../../providers/payment/payment';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Card } from './../../models/card';
import * as Enums from '../../providers/enums';
import { LoadingProvider } from './../../providers/loading/loading';
import { CreditCardProvider } from '../../providers/creditCards/creditCards';
import { SwalProvider } from '../../providers/swal/swal';


@Component({
  selector: 'page-my-cards',
  templateUrl: 'my-cards.html',
})
export class MyCardsPage {


  public cards: Card[];

  public loadingCards: boolean = true;

  constructor(
    public navCtrl: NavController, 
    public navParams: NavParams,
    private analyticsProvider: AnalyticsProvider,
    public swalProvider: SwalProvider,
    public loadingProvider: LoadingProvider,
    public paymentProvider: PaymentProvider,
    public creditCard: CreditCardProvider,
    ) {
  }

  async ionViewDidLoad() {
    this.getCards();
  }

  async getCards() {
    this.loadingProvider.present();
    this.cards = await this.paymentProvider.getCards();
    this.loadingCards = false;
    this.loadingProvider.dismiss();
  }

  async addCard() {
    if (!this.cards || !this.cards.length) {
      await this.swalProvider.showCardAddInfo();
    }
    this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_CARD);
    this.callAddCardModal();
  }

  async deleteCard(card: Card) {
    try {
      const cards = await this.paymentProvider.deleteCardConfirm(card);
      this.analyticsProvider.logEvent(Enums.LogEvents.DELETE_CREDIT_CARD);
      this.getCards();
    } catch (e) {
      this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_DELETE_CREDIT_CARD);
    }
   
  }


  callAddCardModal() {
    const modal = this.paymentProvider.getAddCardModal();
    modal.onDidDismiss(() => {
        this.getCards();
    });
    return modal.present();
  }



}
