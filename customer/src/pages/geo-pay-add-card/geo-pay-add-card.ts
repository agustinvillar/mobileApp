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
  email: string;
  commerceOperation: string;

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
      this.email = response.Email;
      this.geopay.createGeopayAddCardReference().then(code => {
        this.commerceOperation = code;
        const url = API_URL + `GeoPayUI/AddCard?` +
          `sessionToken=${this.sessionToken}` +
          `&netId=${this.netId}` +
          `&cardCodes=${this.cardBrands}` +
          `&email=${this.email}` +
          `&commerceOperation=${this.commerceOperation}` +
          `&url=${response.CallbackUrl}`;

        const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no' };
        const browser = this.iab.create(url, '_blank', options);
        const subExit = browser.on('exit').subscribe(() => { this.finish(); });
        const subLoadStop = browser.on('loadstop').subscribe(() => { setTimeout(() => { this.loadingProvider.dismiss(); }, 200); });

        this.geopay.listenAddCardReference(code).subscribe(doc => {
          if (doc.status != undefined) {
            if (doc.status === true) {
              this.swalProvider.showInfo('La tarjeta ha sido agregada correctamente', 'success');
            }
            else {
              this.swalProvider.showInfo('La tarjeta no se ha podido agregar', 'error');
            }
            this.loading.dismiss();
            subExit.unsubscribe();
            browser.close();
            this.finish();
          }
        });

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
