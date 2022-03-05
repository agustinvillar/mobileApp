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

  /**
   * Define cards Mercado pago
   */
  public cardsMp: Card[] = [];
  /**
   *  Define Loading cards
   **/ 
  public loadingCards: boolean = true;
  /**
   * Define cards GeoPay
   */
   public cardsGeo: Card[] = [];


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
    await this.getCardsMp();
    await this.getCardsGeo();
    this.loadingCards = false;
  }

  /**
   * get all cards (Mercado pago)
   */
  async getCardsMp() {
    this.loadingProvider.present();
    this.cardsMp = await this.paymentProvider.getCards();
    this.loadingProvider.dismiss();
  }
  /**
   * Add new card (Mercado pago)
   */
  async addCardMp() {
    this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_CARD);
    this.callAddCardModalMp();
  }
  /**
   * Remove card (Mercado pago)
   * @param card 
   */
  async deleteCardMp(card: Card) {
    try {
      this.cardsMp = this.cardsMp.filter((item) => {
        if (item.Id != card.Id) {
          return item;
        }
      });
      await this.paymentProvider.deleteCardConfirm(card);
      this.analyticsProvider.logEvent(Enums.LogEvents.DELETE_CREDIT_CARD);
    } catch (e) {
      this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_DELETE_CREDIT_CARD);
    }

  }

  /**
   * Mostrar Modal Mercado pago
   * @returns 
   */
  callAddCardModalMp() {
    const modal = this.paymentProvider.getAddCardModal();
    modal.onDidDismiss(() => {
      this.getCardsMp();
    });
    return modal.present();
  }


  /**
   * get all cards (GeoPay)
   */
  async getCardsGeo() {
    this.loadingProvider.present();
    this.cardsGeo = await this.paymentProvider.getCards();
    this.loadingProvider.dismiss();
  }
  /**
   * Add new card (GeoPay)
   */
  async addCardGeo() {
    this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_CARD);
    this.callAddCardModalGeo();
  }
  /**
   * Remove card (GeoPay)
   * @param card 
   */
  async deleteCardGeo(card: Card) {
    try {
      this.cardsGeo = this.cardsGeo.filter((item) => {
        if (item.Id != card.Id) {
          return item;
        }
      });
      await this.paymentProvider.deleteCardConfirm(card);
      this.analyticsProvider.logEvent(Enums.LogEvents.DELETE_CREDIT_CARD);
    } catch (e) {
      this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_DELETE_CREDIT_CARD);
    }

  }

  /**
   * Mostrar Modal GeoPay
   * @returns 
   */
  callAddCardModalGeo() {
    const modal = this.paymentProvider.getAddCardModal();
    modal.onDidDismiss(() => {
      this.getCardsGeo();
    });
    return modal.present();
  }


}
