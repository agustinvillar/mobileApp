import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';

/**
 * Generated class for the ModaltablepickerPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modaltablepicker',
  templateUrl: 'modaltablepicker.html',
})
export class ModaltablepickerPage {

  availableTables: any;
  constructor(public navCtrl: NavController, public navParams: NavParams) {
    this.availableTables = navParams.get('tables');
    console.log('availableTables', this.availableTables);
  }



}
