import { Component } from '@angular/core';
import { ModalController, NavParams, ViewController } from 'ionic-angular';

import { User, UserAddress } from '../../models/user';
import { AddressDetailPage } from '../addressDetail/addressDetail';

@Component({
  selector: 'page-addressesmodal',
  templateUrl: 'addressesModal.html',
})
export class AddressesModalPage {
  user: User;
  selectedAddress: UserAddress;

  constructor(public navParams: NavParams, private viewCtrl: ViewController, private modalCtrl: ModalController) {
    this.user = this.navParams.get('user');
    this.selectedAddress = this.navParams.get('selectedAddress');
  }

  select(address: UserAddress) {
    this.viewCtrl.dismiss(address);
  }

  async edit(address: UserAddress) {
    const modal = this.modalCtrl.create(AddressDetailPage, { user: this.user, address: address });
    modal.onDidDismiss(address => {
      if (address) this.select(address);      
    });
    modal.present();
  }

  async add() {
    const modal = this.modalCtrl.create(AddressDetailPage, { user: this.user });
    modal.onDidDismiss(address => {
      if (address) this.select(address);
    });
    modal.present();
  }
}
