import { API_URL } from './../../providers/constants';
import { SwalProvider } from './../../providers/swal/swal';
import { GeoPayProvider } from './../../providers/geo-pay/geo-pay';
import { StoreProvider } from './../../providers/store/store';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { AddCardPage } from '../abstracts/addCard';
import { Card } from '../../models/card';
import { Store } from '../../models/store';
import { GEOPAY_ADDCARD_URL } from '../../providers/constants';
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

    this.loading.present('Cargando...');
    this.geopay.clientCards(this.store.merchantId).then(response => {
      this.sessionToken = response.SessionToken;
      this.netId = response.NetId;
      this.cardBrands = response.CardsCode;
      this.loading.dismiss();

      // let form = (document.getElementById('requestForm') as HTMLFormElement);
      // form.action = GEOPAY_ADDCARD_URL;
      // form.children.namedItem('sessionToken').setAttribute('value', this.sessionToken);
      // form.children.namedItem('netId').setAttribute('value', this.netId);
      // form.children.namedItem('cardType').setAttribute('value', this.cardBrands);

      const url = API_URL + `GeoPayUI/AddCard?sessionToken=${this.sessionToken}&netId=${this.netId}&cardCodes=${this.cardBrands}`;
      const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no' };
      const browser = this.iab.create(url, '_self', options);
      browser.on('exit').subscribe(() => { this.dispose(); })


      // console.log(form.outerHTML);
      // form.submit();

    }).catch(e => {
      this.dispose();
      this.swalProvider.showNotification('Ocurrió un error, por favor intentelo nuevamente.', 'OK', 'error');
    });
  }

  getCards(): Promise<Card[]> {
    return this.geopay.getCards(this.store);
  }

}
