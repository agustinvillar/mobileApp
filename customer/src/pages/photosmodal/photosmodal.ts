import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, Platform, ViewController } from 'ionic-angular';
import { Store } from '../../models/store';

/**
 * Generated class for the PhotosmodalPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-photosmodal',
  templateUrl: 'photosmodal.html',
})
export class PhotosmodalPage {

  photos: any;
  store: Store;
  constructor(public navCtrl: NavController, public navParams: NavParams,
    private platform: Platform, private viewCtrl: ViewController) {
      platform.registerBackButtonAction(() =>{
        if(this.navCtrl.canGoBack()){
          this.navCtrl.pop();
        }
      })
    this.store = navParams.get('store');
  }
  
  dismiss() {
    this.viewCtrl.dismiss();
  }
}
