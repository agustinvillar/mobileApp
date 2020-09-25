import { Component } from '@angular/core';
import { NavController, NavParams, Platform, ViewController } from 'ionic-angular';
import { Store } from '../../models/store';

@Component({
  selector: 'page-photosmodal',
  templateUrl: 'photosmodal.html',
})
export class PhotosmodalPage {

  photos: any;
  store: Store;
  constructor(public navCtrl: NavController, public navParams: NavParams,
    private platform: Platform, private viewCtrl: ViewController) {
      this.photosModalMain();
  }

  photosModalMain(){
    this.platform.registerBackButtonAction(() => {
      if (this.navCtrl.canGoBack()) {
        this.navCtrl.pop();
      }
    })
    this.store = this.navParams.get('store');
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
