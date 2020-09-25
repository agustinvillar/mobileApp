import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import { Bookings } from '../../models/bookings';

@Component({
  selector: 'page-modalbookorder',
  templateUrl: 'modalbookorder.html',
})
export class ModalbookorderPage {

  public order: any;
  public booking: Bookings;
  constructor(public navParams: NavParams, public viewCtrl: ViewController) {
    this.booking = this.navParams.get('booking');
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
