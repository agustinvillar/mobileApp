import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { PaymentProvider } from './../../providers/payment/payment';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Card } from './../../models/card';
import * as Enums from '../../providers/enums';
import { LoadingProvider } from './../../providers/loading/loading';
import { CreditCardProvider } from '../../providers/creditCards/creditCards';
import { SwalProvider } from '../../providers/swal/swal';
import { StoreProvider } from '../../providers/store/store';
import { MENOO_MERCHANT_ID, TIMEOUT_LOADER_CARD } from '../../providers/constants';
import { StorageProvider } from '../../providers/storage/storage';
import { CREDIT_CARD, CREDIT_CARD_SAVE } from '../../providers/messages';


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

  public menooStore = {
    "paymentProvider": 2,
    "merchantId": MENOO_MERCHANT_ID,
  };

  readonly CREDIT_CARD = CREDIT_CARD;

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
    public storeProvider: StoreProvider,
    public storage: StorageProvider
  ) {
    this.analyticsProvider.trackPage(Enums.Views.MY_CARD_PAGE);
  }

  async ionViewDidLoad() {
    this.loadingProvider.present();
    await this.getCardsMp();
    await this.getCardsGeo();
    this.loadingProvider.dismiss();
    this.loadingCards = false;
  }

  /**
   * get all cards (Mercado pago)
   */
  async getCardsMp() {
    if (this.storage.get(Enums.Locals.CREDIT_CARDS_MP) &&
      JSON.parse(this.storage.get(Enums.Locals.CREDIT_CARDS_MP)).length > 0
    ) {
      this.cardsMp = JSON.parse(this.storage.get(Enums.Locals.CREDIT_CARDS_MP)) || [];
    } else {
      this.cardsMp = await this.paymentProvider.getCards();
      setTimeout(() => {
        this.storage.set(Enums.Locals.CREDIT_CARDS_MP, JSON.stringify(this.cardsMp || []))
      }, TIMEOUT_LOADER_CARD)

    }
    return this.cardsMp;
  }
  /**
   * Add new card (Mercado pago)
   */
  async addCardMp() {
    this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_CARD_TABLE);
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
      setTimeout(() => {
        this.storage.set(Enums.Locals.CREDIT_CARDS_MP, JSON.stringify(this.cardsMp || []))
      }, TIMEOUT_LOADER_CARD)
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
      if (this.storage.get(Enums.Locals.ADD_CARD)) {
        this.storage.clearItem(Enums.Locals.CREDIT_CARDS_MP);
        this.loadingProvider.present();
        this.getCardsMp().then(() => {
          this.swalProvider.showInfo(CREDIT_CARD_SAVE, 'success');
          this.loadingProvider.dismiss();
          this.storage.clearItem(Enums.Locals.ADD_CARD)
        });
      }
    });
    return modal.present();
  }


  /**
   * get all cards (GeoPay)
   */
  async getCardsGeo() {
    if (this.storage.get(Enums.Locals.CREDIT_CARDS_GEO) &&
      JSON.parse(this.storage.get(Enums.Locals.CREDIT_CARDS_GEO)).length > 0
    ) {
      this.cardsGeo = JSON.parse(this.storage.get(Enums.Locals.CREDIT_CARDS_GEO)) || [];
    } else {
      this.cardsGeo = await this.paymentProvider.getCards(this.menooStore);
      setTimeout(() => {
        this.storage.set(Enums.Locals.CREDIT_CARDS_GEO, JSON.stringify(this.cardsGeo || []))
      }, TIMEOUT_LOADER_CARD)
    }
    return this.cardsGeo;
  }
  /**
   * Add new card (GeoPay)
   */
  async addCardGeo() {
    this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_CARD_TABLE);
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
      setTimeout(() => {
        this.storage.set(Enums.Locals.CREDIT_CARDS_GEO, JSON.stringify(this.cardsGeo || []))
      }, TIMEOUT_LOADER_CARD)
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
  async callAddCardModalGeo() {
    const modal = this.paymentProvider.getAddCardModal(this.menooStore);
    modal.onDidDismiss(() => {
      if (this.storage.get(Enums.Locals.ADD_CARD)) {
        this.storage.clearItem(Enums.Locals.CREDIT_CARDS_GEO);
        this.loadingProvider.present();
        this.getCardsGeo().then(() => {
          this.swalProvider.showInfo(CREDIT_CARD_SAVE, 'success');
          this.loadingProvider.dismiss();
          this.storage.clearItem(Enums.Locals.ADD_CARD)
        });
      }
    });
    modal.present();
  }


}
