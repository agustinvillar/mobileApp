import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import { Order } from '../../models/order';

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
