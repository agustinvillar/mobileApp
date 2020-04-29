import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';
import { PayPage } from '../abstracts/payment';

@Component({
  selector: 'page-pay-geo-pay',
  templateUrl: 'pay-geo-pay.html',
})
export class PayGeoPayPage extends PayPage {

  constructor(public loadingProvider: LoadingProvider, public viewCtrl: ViewController,
    public navParams: NavParams) {
    super(loadingProvider, viewCtrl, navParams);
  }

  checkout() {
    throw new Error("Method not implemented.");
  }

}
