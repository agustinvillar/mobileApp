import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NavController, NavParams } from 'ionic-angular';

import { User } from "../../models/user";
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'page-addAddress',
  templateUrl: 'addAddress.html'
})

export class AddAddressPage {
  addressForm: FormGroup;
  user: User;
  namePattern: RegExp = /^(([a-zA-ZñÑáéíóúÁÉÍÓÚ0-9 ]+)([ ]+)?)+$/;

  constructor(
    private nav: NavController, private loadingProvider: LoadingProvider,
    private navParams: NavParams, private swalProvider: SwalProvider,
    public formBuilder: FormBuilder
  ) {
    this.user = this.navParams.get('user');

    this.addressForm = this.formBuilder.group({
      street: new FormControl('', Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(this.namePattern)])),
      number: new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.namePattern)])),
      apartment: new FormControl('', Validators.compose([Validators.pattern(this.namePattern)])),
      streetCorner: new FormControl('', Validators.compose([Validators.pattern(this.namePattern)])),
      city: new FormControl('', Validators.compose([Validators.pattern(this.namePattern)])),
      neighborhood: new FormControl('', Validators.compose([Validators.pattern(this.namePattern)])),
      comments: new FormControl('', Validators.compose([Validators.pattern(this.namePattern)])),
    });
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
