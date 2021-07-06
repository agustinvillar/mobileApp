import { Component } from '@angular/core';
import { InAppBrowser, InAppBrowserOptions } from '@ionic-native/in-app-browser';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { Card } from '../../models/card';
import { Store } from '../../models/store';
import { ERROR_CARD_ADD, ERROR_TRY_AGAIN } from '../../providers/errors';
import { AddCardPage } from '../abstracts/addCard';
import { API_URL } from './../../providers/constants';
import { GeoPayProvider } from './../../providers/geo-pay/geo-pay';
import { LoadingProvider } from './../../providers/loading/loading';
import { SwalProvider } from './../../providers/swal/swal';

@Component({
  selector: 'page-geo-pay-add-card',
  templateUrl: 'geo-pay-add-card.html',
})
export class GeoPayAddCardPage extends AddCardPage {

  store: Store;

  constructor(protected navCtrl: NavController, protected navParams: NavParams, protected viewCtrl: ViewController,
    protected loadingProvider: LoadingProvider, private geopay: GeoPayProvider, private swalProvider: SwalProvider,
    private iab: InAppBrowser) {
    super(viewCtrl, loadingProvider);
    this.store = this.navParams.get('store');
    this.show();
  }

  async show() {
    this.loadingProvider.present();
    try{
      const response = await this.geopay.clientCards(this.store.merchantId);
      const code = await this.geopay.createGeopayAddCardReference();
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
        browser.on('loadstop').subscribe(() => { setTimeout(() => { this.loadingProvider.dismiss(); }, 200); });

        this.geopay.listenAddCardReference(code).subscribe(doc => {
          if (doc.status != undefined) {
            doc.status === true ?
              this.swalProvider.showInfo('La tarjeta ha sido agregada correctamente', 'success') :
              this.swalProvider.showInfo(ERROR_CARD_ADD, 'error');
            this.loading.dismiss();
            subExit.unsubscribe();
            browser.close();
            this.finish();
          }
        });
    }
    catch(e){
      this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
      this.dispose();
    }
  }

  getCards(): Promise<Card[]> {
    this.loadingProvider.present();
    return new Promise(async (resolve, reject) => {
      try{
        const cards = await this.geopay.getCards(this.store);
        this.loadingProvider.dismiss();
        return resolve(cards);
      }
      catch(e){
        this.loadingProvider.dismiss();
        return reject(e);
      }
    });
  }

}
