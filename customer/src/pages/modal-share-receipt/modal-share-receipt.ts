import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { SocialSharing } from '@ionic-native/social-sharing';

/**
 * Generated class for the ModalShareReceiptPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-share-receipt',
  templateUrl: 'modal-share-receipt.html',
})
export class ModalShareReceiptPage {

  photo: any;

  constructor(public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController,
    private socialSharing: SocialSharing) {
      this.photo = navParams.get('photoShare');
      console.log('foto', this.photo);
  }


  dismiss(){
    this.viewCtrl.dismiss();
  }

  shareViaWhatsapp(){
    try{
    this.socialSharing.shareViaWhatsApp('Mi recibo en Menoo!', this.photo.URI);
    }
    catch(err){
      console.log(err);
    }
  }

}
