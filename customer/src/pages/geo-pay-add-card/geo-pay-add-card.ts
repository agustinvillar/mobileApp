import { LoadingProvider } from './../../providers/loading/loading';
import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { AddCardPage } from '../abstracts/addCard';
import { Card } from '../../models/card';

@Component({
  selector: 'page-geo-pay-add-card',
  templateUrl: 'geo-pay-add-card.html',
})
export class GeoPayAddCardPage extends AddCardPage {

  constructor(protected navCtrl: NavController, protected navParams: NavParams,
    protected viewCtrl: ViewController, protected loadingProvider: LoadingProvider) {
    super(viewCtrl, loadingProvider);
  }

  getCards(): Promise<Card[]> {
    throw new Error("Method not implemented.");
  }

}
