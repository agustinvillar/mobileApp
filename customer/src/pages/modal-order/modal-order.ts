import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';

/**
 * Generated class for the ModalOrderPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-order',
  templateUrl: 'modal-order.html',
})
export class ModalOrderPage {
  public currentTA: Order;

  constructor(public navParams: NavParams, public viewCtrl: ViewController) {
     this.currentTA = navParams.get('order');
  }
  
  dismiss() {
    this.viewCtrl.dismiss();
  }
}
