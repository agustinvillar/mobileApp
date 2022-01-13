import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import { Promotions } from '../../models/promotions';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views } from '../../providers/enums';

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

  constructor(
    public navParams: NavParams, 
    public viewCtrl: ViewController,
    public analyticsProvider: AnalyticsProvider
    ) {
    this.currentPromotion = navParams.get('promotion');
    this.analyticsProvider.trackPage(Views.PROMOTION);
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
