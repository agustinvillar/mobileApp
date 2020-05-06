import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
declare let cordova: any;

/**
 * Generated class for the MaphmsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@IonicPage()
@Component({
  selector: 'page-maphms',
  templateUrl: 'maphms.html',
})
export class MaphmsPage {

  constructor(public navCtrl: NavController, public navParams: NavParams) {
    console.log(cordova.plugins.HMSMapPlugin);
    cordova.plugins.HMSMapPlugin.openHuaweiMap();
  }

}
