import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { User } from "../../models/user";
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'page-addAddress',
  templateUrl: 'addAddress.html'
})

export class AddAddressPage {
  user: User;

  constructor(
    private nav: NavController, private loadingProvider: LoadingProvider,
    private navParams: NavParams, private swalProvider: SwalProvider
  ) {
    this.user = this.navParams.get('user');
  }

  async add() {
    try {
      this.loadingProvider.present();
      
      this.loadingProvider.dismiss();
      this.nav.pop();
    } catch (error) {
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(error, 'error');
    }
  }
}
