import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalController } from 'ionic-angular';
import { User, UserAddress } from '../../models/user';
import { AddressDetailPage } from '../../pages/addressDetail/addressDetail';
import { AddressesModalPage } from '../../pages/addressesModal/addressesModal';

@Component({
  selector: 'selectAddress',
  templateUrl: 'selectAddress.html'
})
export class SelectAddressComponent {
  @Input('user') user: User;
  @Input('value') selectedAddress: UserAddress;
  @Output() valueChange = new EventEmitter<UserAddress>();

  constructor(private modalCtrl: ModalController) {}

  ngOnInit() {
    if (this.user.addresses && this.user.addresses.length) {
      this.selectedAddress = this.user.addresses[this.user.addresses.length-1];
      this.emit();
    }
  }
  
  emit() {
    this.valueChange.emit(this.selectedAddress);
  }

  all() {
    const modal = this.modalCtrl.create(
      AddressesModalPage, 
      { user: this.user, selectedAddress: this.selectedAddress },
      { cssClass: 'modal-bottom' }
    );
    modal.onDidDismiss(data => {
      if (data) {
        this.selectedAddress = data === 'delete' ? null : data;
        this.emit();
      }
    });
    modal.present();
  }

  async add(address: UserAddress = null) {
    const modal = this.modalCtrl.create(AddressDetailPage, { user: this.user, address: address });
    modal.onDidDismiss(data => {
      if (data) {
        this.selectedAddress = data;
        this.emit();
      }
    });
    modal.present();
  }
}
