import { GeoPayProvider } from './../../providers/geo-pay/geo-pay';
import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';
import { PayPage } from '../abstracts/payment';
import { Card } from '../../models/card';

@Component({
  selector: 'page-pay-geo-pay',
  templateUrl: 'pay-geo-pay.html',
})
export class PayGeoPayPage extends PayPage {

  card: Card;
  cardCVV: string;

  constructor(public loadingProvider: LoadingProvider, public viewCtrl: ViewController,
    public navParams: NavParams, private geopay: GeoPayProvider) {
    super(loadingProvider, viewCtrl, navParams);

    this.card = this.navParams.get('card');

    console.log('Pagar Geopay');
  }

  checkout() {
    this.geopay.pay(this.card.SessionToken, this.card.Token, this.amount, this.cardCVV, this.service).then(payment => {
      this.approved(payment.PaymentId);
    }).catch(e => {
      this.rejected();
    });
  }
  dispose() {
    this.rejected();
  }

}
