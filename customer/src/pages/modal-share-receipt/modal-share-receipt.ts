import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { SocialSharing } from '@ionic-native/social-sharing';
import { SwalProvider } from '../../providers/swal/swal';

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
  sendTo: string;
  sendToEmail: string[];

  constructor(public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController,
    private socialSharing: SocialSharing, private swalProvider: SwalProvider) {
    this.photo = navParams.get('photoShare');
  }


  dismiss() {
    this.viewCtrl.dismiss();
  }

  shareViaWhatsapp() {
    this.socialSharing.shareViaWhatsApp('Mi recibo en Menoo!', this.photo.URI).then(() => {
    }).catch((err) => {
      this.swalProvider.showInfo('Ha ocurrido un error al compartir su recibo, intente mas tarde!', 'error', undefined, true);
      console.log('error', err);
    });;
  }

  shareViaFacebook() {
    this.socialSharing.shareViaFacebook('Mi recibo en Menoo!', this.photo.URI).then(() => {
    }).catch((err) => {
      this.swalProvider.showInfo('Ha ocurrido un error al compartir su recibo, intente mas tarde!', 'error', undefined, true);
      console.log('error', err);
    });
  }

  shareViaInstagram() {
    this.socialSharing.shareViaInstagram('Mi recibo en Menoo!', this.photo.URI).then(() => {
    }).catch((err) => {
      this.swalProvider.showInfo('Ha ocurrido un error al compartir su recibo, intente mas tarde!', 'error', undefined, true);
      console.log('error', err);
    });;
  }

  shareViaTwitter() {
    this.socialSharing.shareViaTwitter('Mi recibo en Menoo!', this.photo.URI).then(() => {
    }).catch((err) => {
      this.swalProvider.showInfo('Ha ocurrido un error al compartir su recibo, intente mas tarde!', 'error', undefined, true);
      console.log('error', err);
    });
  }

  shareViaEmail() {
    this.socialSharing.canShareViaEmail().then(() => {
      this.sendToEmail = [];
      this.sendToEmail.push(this.sendTo)
      this.socialSharing.shareViaEmail('Este es mi recibo en Menoo!', 'Mi recibo en Menoo!', this.sendToEmail, undefined, undefined, this.photo.URI).then(() => {
      }).catch((err) => {
        this.swalProvider.showInfo('Ha ocurrido un error al compartir su recibo, intente mas tarde!', 'error', undefined, true);
        console.log('error', err);
      });
    }).catch((err) => {
      this.swalProvider.showInfo('No es posible compartir por email en este dispositivo, intente mas tarde!', 'error', undefined, true);
      console.log('error', err);
    })
  }
}
