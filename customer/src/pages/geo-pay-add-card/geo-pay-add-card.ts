import { API_URL } from './../../providers/constants';
import { SwalProvider } from './../../providers/swal/swal';
import { GeoPayProvider } from './../../providers/geo-pay/geo-pay';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { AddCardPage } from '../abstracts/addCard';
import { Card } from '../../models/card';
import { Store } from '../../models/store';
import { InAppBrowserOptions, InAppBrowser } from '@ionic-native/in-app-browser';
import { ERROR_TRY_AGAIN, ERROR_CARD_ADD } from '../../providers/errors';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Locals, LogEvents, Views } from '../../providers/enums';
import { StorageProvider } from '../../providers/storage/storage';

@Component({
  selector: 'page-geo-pay-add-card',
  templateUrl: 'geo-pay-add-card.html',
})
export class GeoPayAddCardPage extends AddCardPage {

  store: Store;

  constructor(public storage: StorageProvider,protected navCtrl: NavController, protected navParams: NavParams, protected viewCtrl: ViewController,
    protected loadingProvider: LoadingProvider, private geopay: GeoPayProvider, private swalProvider: SwalProvider,
    private iab: InAppBrowser, protected analyticsProvider: AnalyticsProvider) {
    super(viewCtrl, loadingProvider, analyticsProvider);
    this.store = this.navParams.get('store');
    this.show();
    this.analyticsProvider.trackPage(Views.GEOPAY);
  }

  show() {
    this.loadingProvider.present();
    this.geopay.clientCards(this.store.merchantId).then(response => {
      this.geopay.createGeopayAddCardReference().then(code => {
        const url = API_URL + `GeoPayUI/AddCard?` +
          `sessionToken=${response.SessionToken}` +
          `&netId=${response.NetId}` +
          `&cardCodes=${response.CardsCode}` +
          `&email=${response.Email}` +
          `&commerceOperation=${code}` +
          `&url=${response.CallbackUrl}`;

        const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no' };
        const browser = this.iab.create(url, '_blank', options);
        const subExit = browser.on('exit').subscribe(() => { this.finish(); });
        browser.on('loadstop').subscribe(() => {
          
        });

        this.geopay.listenAddCardReference(code).subscribe(doc => {
          if (doc.status != undefined) {

            if (doc.status !== true) {
              this.swalProvider.showInfo(ERROR_CARD_ADD, 'error');
            }
            this.storage.set(Locals.ADD_CARD, 1);
            subExit.unsubscribe();
            browser.close();
            this.finish();
          }
        });
      });
    }).catch(() => {
      this.storage.clearItem(Locals.ADD_CARD);
      this.storage.clearItem(Locals.CREDIT_CARDS_GEO);
      this.analyticsProvider.logEvent(LogEvents.ERROR_GET_CARDS_GEOPAY);
      this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
      this.dispose();
    });
  }

  getCards(): Promise<Card[]> {
    this.loadingProvider.present();
    return new Promise((resolve, reject) => {
      this.geopay.getCards(this.store).then(cards => {
        this.loadingProvider.dismiss();
        return resolve(cards);
      }).catch(e => {
        this.analyticsProvider.logEvent(LogEvents.ERROR_GET_CARDS_GEOPAY);
        this.loadingProvider.dismiss();
        return reject(e);
      });
    });
  }

}
