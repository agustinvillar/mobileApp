import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Platform } from 'ionic-angular';
import { SocialSharing } from '@ionic-native/social-sharing';
import { SwalProvider } from '../../providers/swal/swal';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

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
    public platform: Platform, private analyticsProvider: AnalyticsProvider) {
    this.photo = navParams.get('photoShare');
    this.platform.registerBackButtonAction(() => {
      this.dismiss();
    });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  shareViaWhatsapp() {
    this.socialSharing.shareViaWhatsApp('¡Mi recibo en Menoo!', this.photo.URI).then(() => {
    }).catch((err) => {
      this.analyticsProvider.logButtonClicked('err_shareReceiptViaWhatsapp', 'MODAL_SHARE_RECEIPT');
      this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
      console.error('error', err);
    });;
  }

  shareViaFacebook() {
    this.socialSharing.shareViaFacebook('¡Mi recibo en Menoo!', this.photo.URI).then(() => {
    }).catch((err) => {
      this.analyticsProvider.logButtonClicked('err_shareReceiptViaFacebook', 'MODAL_SHARE_RECEIPT');
      this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
      console.error('error', err);
    });
  }

  shareViaInstagram() {
    this.socialSharing.shareViaInstagram('¡Mi recibo en Menoo!', this.photo.URI).then(() => {
    }).catch((err) => {
      this.analyticsProvider.logButtonClicked('err_shareReceiptViaInstagram', 'MODAL_SHARE_RECEIPT');
      this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
      console.error('error', err);
    });;
  }

  shareViaTwitter() {
    this.socialSharing.shareViaTwitter('¡Mi recibo en Menoo!', this.photo.URI).then(() => {
    }).catch((err) => {
      this.analyticsProvider.logButtonClicked('err_shareReceiptViaTwitter', 'MODAL_SHARE_RECEIPT');
      this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
      console.error('error', err);
    });
  }

  shareViaEmail() {
    this.socialSharing.canShareViaEmail().then(() => {
      this.sendToEmail = [];
      this.sendToEmail.push(this.sendTo)
      this.socialSharing.shareViaEmail('Éste es mi recibo en Menoo!', '¡Mi recibo en Menoo!', this.sendToEmail, undefined, undefined, this.photo.URI).then(() => {
      }).catch((err) => {
        this.analyticsProvider.logButtonClicked('err_shareReceiptViaEmail', 'MODAL_SHARE_RECEIPT');
        this.swalProvider.showInfo('Ha ocurrido un error al compartir tu recibo, intenta más tarde!', 'error', undefined, true);
        console.error('error', err);
      });
    }).catch((err) => {
      this.swalProvider.showInfo('No es posible compartir por email en éste dispositivo, intenta más tarde!', 'error', undefined, true);
      console.error('error', err);
    })
  }
}
