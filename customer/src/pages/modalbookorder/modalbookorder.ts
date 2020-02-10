import { Component } from '@angular/core';
import { IonicPage, NavParams, ViewController } from 'ionic-angular';
import { Bookings } from '../../models/bookings';

/**
 * Generated class for the ModalbookorderPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@IonicPage()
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

  dismiss(){
    this.viewCtrl.dismiss();
  }

}
