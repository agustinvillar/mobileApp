import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { PaymentProvider } from './../../providers/payment/payment';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Card } from './../../models/card';
import * as Enums from '../../providers/enums';
import { LoadingProvider } from './../../providers/loading/loading';
import { CreditCardProvider } from '../../providers/creditCards/creditCards';
import { SwalProvider } from '../../providers/swal/swal';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { MENOO_STORE_ID } from '../../providers/constants';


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

   /**
    * Define menoo store
    */
   public menooStore: Store;

  /**
   * init page 
   * @param navCtrl 
   * @param navParams 
   * @param analyticsProvider 
   * @param swalProvider 
   * @param loadingProvider 
   * @param paymentProvider 
   * @param creditCard 
   * @param storeProvider 
   */
  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private analyticsProvider: AnalyticsProvider,
    public swalProvider: SwalProvider,
    public loadingProvider: LoadingProvider,
    public paymentProvider: PaymentProvider,
    public creditCard: CreditCardProvider,
    public storeProvider: StoreProvider
  ) {
    this.analyticsProvider.trackPage(Enums.Views.MY_CARD_PAGE);
  }

  async ionViewDidLoad() {
    this.loadingProvider.present();
    this.menooStore = await this.storeProvider.getStoreById(MENOO_STORE_ID);
    await this.getCardsMp();
    await this.getCardsGeo();
    this.loadingProvider.dismiss();
    this.loadingCards = false;
  }

  /**
   * get all cards (Mercado pago)
   */
  async getCardsMp() {
    this.cardsMp = await this.paymentProvider.getCards();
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
    this.cardsGeo = await this.paymentProvider.getCards(this.menooStore);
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
      await this.paymentProvider.deleteCardConfirm(card, this.menooStore);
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
    const modal = this.paymentProvider.getAddCardModal(this.menooStore);
    modal.onDidDismiss(() => {
      this.getCardsGeo();
    });
    return modal.present();
  }


}
