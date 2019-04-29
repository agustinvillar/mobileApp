import { Component } from '@angular/core';
import { NavController,LoadingController, ToastController } from 'ionic-angular';
import { User } from "../../models/user";
import { UserProvider } from "../../providers/user/user";
import { CreditCardAddPage } from "../creditCardAdd/creditCardAdd";
import { ModalReceiptsPage } from '../modalReceipts/modalReceipts';
import { HomePage } from "../home/home";
import * as firebase from 'firebase';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html'
})
export class SettingPage {
  user: User;
  payMethod: Array<string>;

  constructor(public nav: NavController, public userProvider: UserProvider,public loadingCtrl: LoadingController, public toastCtrl: ToastController) {
    userProvider.getCurrent().subscribe(user => {
      this.user = user;
      this.payMethod = [];
      this.payMethod.push('************2345');
      this.payMethod.push('************2324');
      console.log('met pago ', this.payMethod);
    })
  }

  addCreditCard(){
    this.nav.push(CreditCardAddPage);
  }

  save(){
    this.userProvider.update(this.user);

    let toast = this.toastCtrl.create({
      message: 'Usuario Actualizado',
      duration: 2000,
      position: 'bottom'
    });
    toast.present();
  }

  // choose file for upload
  chooseFile() {
    document.getElementById('avatar').click();
  }

  seeMyReceipts(){
   this.nav.push(ModalReceiptsPage);
  }

  // upload thumb for item
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    let loading = this.loadingCtrl.create({
      content: 'Espera por favor...'
    });
    loading.present();

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('avatar')).files[0]]) {
      let path = '/users/' + Date.now() + `${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        loading.dismiss();
        this.user.photoUrl = snapshot.downloadURL;
      });
    }
  }
}
