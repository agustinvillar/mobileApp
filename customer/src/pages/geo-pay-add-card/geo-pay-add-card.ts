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

@Component({
  selector: 'page-geo-pay-add-card',
  templateUrl: 'geo-pay-add-card.html',
})
export class GeoPayAddCardPage extends AddCardPage {

  store: Store;
  sessionToken: string;
  netId: string;
  cardBrands: string;

  constructor(protected navCtrl: NavController, protected navParams: NavParams, protected viewCtrl: ViewController,
    protected loadingProvider: LoadingProvider, private geopay: GeoPayProvider, private swalProvider: SwalProvider,
    private iab: InAppBrowser) {
    super(viewCtrl, loadingProvider);
    this.store = this.navParams.get('store');
    this.show();
  }

  show() {
    this.loadingProvider.present();
    this.geopay.clientCards(this.store.merchantId).then(response => {
      this.sessionToken = response.SessionToken;
      this.netId = response.NetId;
      this.cardBrands = response.CardsCode;

      const url = API_URL + `GeoPayUI/AddCard?sessionToken=${this.sessionToken}&netId=${this.netId}&cardCodes=${this.cardBrands}`;
      const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no' };
      const browser = this.iab.create(url, '_blank', options);

      browser.on('exit').subscribe(() => { this.finish(); });

      browser.on('loadstop').subscribe(() => {
        setTimeout(() => { this.loadingProvider.dismiss(); }, 200);
      });

    }).catch(e => {
      this.swalProvider.showNotification('Ocurrió un error, por favor intentelo nuevamente.', 'OK', 'error');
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
        this.loadingProvider.dismiss();
        return reject(e);
      });
    });
  }

}
