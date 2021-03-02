import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalController } from 'ionic-angular';
import { User, UserAddress } from '../../models/user';
import { AddressDetailPage } from '../../pages/addressDetail/addressDetail';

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
    console.log('EMIT')
    this.valueChange.emit(this.selectedAddress);
  }

  async view(address: UserAddress = null) {
    const modal = this.modalCtrl.create(AddressDetailPage, { user: this.user, address: address });
    modal.onDidDismiss(async data => {
      console.log(data)
      if (data) this.selectedAddress = data === 'delete' ? null : data;      
    });
    modal.present();
  }
}
