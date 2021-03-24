import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AngularFirestore } from '@angular/fire/firestore';
import { NavParams, ViewController } from 'ionic-angular';

import { User, UserAddress } from "../../models/user";
import { letterNumbersPattern } from '../../providers/constants';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { ERROR_TRY_AGAIN } from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { SwalProvider } from '../../providers/swal/swal';
import { UserProvider } from '../../providers/user/user';


@Component({
  selector: 'page-addressDetail',
  templateUrl: 'addressDetail.html'
})

export class AddressDetailPage {
  addressForm: FormGroup;
  user: User;
  originalAddress: UserAddress;
  address: UserAddress;

  constructor(
    private loadingProvider: LoadingProvider, private viewCtrl: ViewController,
    private navParams: NavParams, private swalProvider: SwalProvider,
    private formBuilder: FormBuilder, private userProvider: UserProvider,
    private commonCodeProvider: CommonCodeProvider, private afs: AngularFirestore
  ) {
    this.user = this.navParams.get('user');    
    this.originalAddress = this.navParams.get('address');
    this.address = this.originalAddress ? this.commonCodeProvider.cloneObject(this.originalAddress) : new UserAddress();

    this.addressForm = this.formBuilder.group({
      street: new FormControl('', Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(letterNumbersPattern)])),
      number: new FormControl('', Validators.compose([Validators.required, Validators.pattern(letterNumbersPattern)])),
      apartment: new FormControl('', Validators.compose([Validators.pattern(letterNumbersPattern)])),
      streetCorner: new FormControl('', Validators.compose([Validators.required, Validators.pattern(letterNumbersPattern)])),
      city: new FormControl('', Validators.compose([Validators.required, Validators.pattern(letterNumbersPattern)])),
      neighborhood: new FormControl('', Validators.compose([Validators.required, Validators.pattern(letterNumbersPattern)])),
      comments: new FormControl('')
    });
  }

  validateForm() {    
    let controls = this.addressForm.controls;

    if (!this.addressForm.valid) {
      let error: string;
      if (!controls.street.valid) {
        error = controls.street.hasError('required') ? 
          "'Calle' es requerida" : 
          controls.street.hasError('pattern') ? 
            "'Calle' debe contener solo letras o números" : 
            "'Calle' debe tener entre 5 y 30 caracteres";
      } else if (!controls.number.valid) {
        error = controls.number.hasError('required') ? 
          "'Número' es requerido" : "'Número' debe contener solo letras o números";
      } else if (!controls.apartment.valid) {
        error = "'Apartamento' debe contener solo letras o números";
      } else if (!controls.streetCorner.valid) {
        error = controls.streetCorner.hasError('required') ? 
          "'Esquina' es requerida" : "'Esquina' debe contener solo letras o números";
      } else if (!controls.city.valid) {
        error = controls.city.hasError('required') ? 
          "'Ciudad' es requerida" : "'Ciudad' debe contener solo letras o números";
      } else if (!controls.neighborhood.valid) {
        error = controls.neighborhood.hasError('required') ? 
          "'Barrio' es requerido" : "'Barrio' debe contener solo letras o números";
      } else if (!controls.comments.valid) {
        error = "'Comentario' inválido";
      }
      throw { showMsg: error || "Error. Revise el formulario." };
    } 
  }

  async submit() {
    try {
      this.loadingProvider.present();
      this.validateForm();
      this.address.id ? await this.updateAddress() : await this.addAddress();      
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo('Dirección guardada', 'success', 1200, false, 'swal-auto-width');
      this.viewCtrl.dismiss(this.address);
    } catch (error) {
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(error.showMsg || ERROR_TRY_AGAIN, 'error');
    }
  }

  async addAddress() {
    this.address.id = this.afs.createId();
    this.address.apartment = this.address.apartment || '';
    this.address.comments = this.address.comments || ''; 
    this.address = this.commonCodeProvider.cloneObject(this.address);
    const addresses = this.user.addresses ? [ ...this.user.addresses, this.address ] : [ this.address ];
    await this.userProvider.updateAddresses(this.user, addresses);
    this.user.addresses = addresses;
  }

  async updateAddress() {
    if (this.commonCodeProvider.equalObjects(this.address, this.originalAddress)) return this.dismiss();

    let addresses = this.user.addresses.filter(address => address.id !== this.address.id);    
    addresses.push(this.commonCodeProvider.cloneObject(this.address));
    await this.userProvider.updateAddresses(this.user, addresses);
    this.user.addresses = addresses;
  }

  async deleteAddress() {
    try {
      const swalRes = await this.swalProvider.showGeneric({
        title: '¿Seguro que desea eliminar la dirección?',
        type: 'question',
        options: {
          'showCancelButton': true,
          'confirmButtonText': 'eliminar',
          'cancelButtonText': 'cancelar'
        }
      });
      if (!swalRes.value) return;
      this.loadingProvider.present();

      const addresses = this.commonCodeProvider.cloneObject(
        this.user.addresses.filter(address => address.id !== this.address.id)
      );
      await this.userProvider.updateAddresses(this.user, addresses);
      this.user.addresses = addresses;

      this.loadingProvider.dismiss();
      this.swalProvider.showInfo('Dirección eliminada', 'success', 1200, false, 'swal-auto-width');
      this.viewCtrl.dismiss('delete');
    } catch (error) {
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(error.showMsg || ERROR_TRY_AGAIN, 'error');
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
