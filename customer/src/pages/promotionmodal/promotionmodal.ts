import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { Promotions } from '../../models/promotions';

/**
 * Generated class for the PromotionmodalPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-promotionmodal',
  templateUrl: 'promotionmodal.html',
})
export class PromotionmodalPage {

  currentPromotion: Promotions;

  constructor(public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController) {
    this.currentPromotion = navParams.get('promotion');
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
