import { Component } from '@angular/core';
import { NavController, Platform, NavParams } from 'ionic-angular';
import { LandingPage } from '../landing/landing';

@Component({
  selector: 'page-modalCancelled',
  templateUrl: 'modalCancelled.html',
})
export class ModalCancelledPage {
  type: string;
  imgUrl: string;
  pageTitle: string;

  constructor(public navCtrl: NavController, public platform: Platform, public navParams: NavParams) {
    this.modalCancelledMain();
  }

  modalCancelledMain() {
    this.platform.registerBackButtonAction(() => {
      if (this.navCtrl.canGoBack()) {
        this.navCtrl.pop();
      } else {
        this.navCtrl.setRoot(LandingPage)
      }
    })
    this.type = this.navParams.get('type');
    this.setImage();
  }

  setImage() {
    switch (this.type) {
      case 'booking':
        this.pageTitle = 'reserva cancelada';
        this.imgUrl = 'assets/img/booking_cancelled_img.svg';
        break;
    }
  }

  goBack() {
    this.navCtrl.pop();
  }
}
