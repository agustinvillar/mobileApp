import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Platform } from 'ionic-angular';
import { SocialSharing } from '@ionic-native/social-sharing';
import { SwalProvider } from '../../providers/swal/swal';

@Component({
  selector: 'page-modal-share-receipt',
  templateUrl: 'modal-share-receipt.html',
})
export class ModalShareReceiptPage {
  photo: any;
  sendTo: string;
  sendToEmail: string[];

  constructor(public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController,
    private socialSharing: SocialSharing, private swalProvider: SwalProvider, 
    public platform: Platform) {
    this.photo = navParams.get('photoShare');
    this.platform.registerBackButtonAction(() => {
      this.dismiss();
    });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  async shareViaWhatsapp() {
    try {
      await this.socialSharing.shareViaWhatsApp('¡Mi recibo en Menoo!', this.photo.URI);
    } catch (err) {
      this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
      console.log('error', err);
    }
  }

  async shareViaFacebook() {
    try {
      await this.socialSharing.shareViaFacebook('¡Mi recibo en Menoo!', this.photo.URI)
    } catch (err) {
      this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
      console.log('error', err);
    }
  }

  async shareViaInstagram() {
    try {
      await this.socialSharing.shareViaInstagram('¡Mi recibo en Menoo!', this.photo.URI)
    } catch (err) {
      this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
      console.log('error', err);
    }
  }

  shareViaTwitter() {
    try {
      this.socialSharing.shareViaTwitter('¡Mi recibo en Menoo!', this.photo.URI)
    } catch (err) {
      this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
      console.log('error', err);
    }
  }

  async shareViaEmail() {
    try{
      await this.socialSharing.canShareViaEmail()
      this.sendToEmail = [];
      this.sendToEmail.push(this.sendTo)
      try{
        this.socialSharing.shareViaEmail('Éste es mi recibo en Menoo!', '¡Mi recibo en Menoo!', this.sendToEmail, undefined, undefined, this.photo.URI)
      }
      catch(err){
        this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
        console.log('error', err);
      }
    }
    catch(err){
      this.swalProvider.showInfo('No es posible compartir por email en éste dispositivo, intenta más tarde!', 'error', undefined, true);
      console.log('error', err);
    }
  }
}
