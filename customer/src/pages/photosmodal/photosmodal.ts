import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, Platform, ViewController } from 'ionic-angular';
import { Store } from '../../models/store';
import { PhotoViewer } from '@ionic-native/photo-viewer';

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
  constructor(public navCtrl: NavController, public navParams: NavParams, private photoViewer: PhotoViewer,
    private platform: Platform, private viewCtrl: ViewController) {
      platform.registerBackButtonAction(() =>{
        if(this.navCtrl.canGoBack()){
          this.navCtrl.pop();
        }
      })
    this.store = navParams.get('store');
    console.log(this.store);
    this.photos = [
      {
        src: 'store.logoImage',
        sub: 'Subtitulo'
      }
    ]
  }
  viewPhoto(){
    this.photoViewer.show('{{store.logoImage}}');
  }
  
  dismiss() {
    this.viewCtrl.dismiss();
  }
}
