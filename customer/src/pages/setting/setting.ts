import { Component } from '@angular/core';
import { NavController,LoadingController, ToastController, Events } from 'ionic-angular';
import { User } from "../../models/user";
import { UserProvider } from "../../providers/user/user";
import { CreditCardAddPage } from "../creditCardAdd/creditCardAdd";
import { ModalReceiptsPage } from '../modalReceipts/modalReceipts';
import { HomePage } from "../home/home";
import { Events } from 'ionic-angular';
import * as firebase from 'firebase';
import Swal from 'sweetalert2'
import { HomeSelectorPage } from '../homeSelector/homeSelector';
import { AngularFirestore } from 'angularfire2/firestore';

declare let swal: any;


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

  constructor(public nav: NavController, public userProvider: UserProvider,public loadingCtrl: LoadingController, public toastCtrl: ToastController,
    public afs: AngularFirestore, public events: Events) {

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
    Swal({
      title: '<strong>Cambios Guardados</strong>',
      type: 'info',
      html:''+
      '<br><br><div class="swalButtonContainer"><button id="btnKeepChanging" type="button" role="button"" class="customSwalBtnRed">' + 'OK' + '</button>' +
      '<br><br><div class="swalButtonContainer"><button id="btnAcceptChanges" type="button" role="button"" class="customSwalBtnRed">' + 'Inicio' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    this.userProvider.update(this.user).then(() => {
    let btn = document.getElementById("btnAcceptChanges");
    btn.addEventListener("click", (e:Event) => {
      Swal.close();
        this.nav.setRoot(HomePage);
    });
    let btn2 = document.getElementById("btnKeepChanging");
    btn2.addEventListener("click", (e:Event) => Swal.close());
    })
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
    })
    loading.present();
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('avatar')).files[0]]) {
      if(selectedFile.name.endsWith(".jpg") || (selectedFile.name.endsWith(".png"))){
      let path = '/users/' + Date.now() + `${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        loading.dismiss();
        this.user.photoUrl = snapshot.downloadURL;
    });
  }
    else{
      loading.dismiss();
      Swal({
        title: '<strong>Archivo no Permitido</strong>',
        type: 'error',
        html:'El tipo de archivo seleccionado debe ser JPG o PNG'+
        '<br><br><div class="swalButtonContainer"><button id="btnAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnAccept");
      btn.addEventListener("click", (e:Event) => {
        Swal.close();
      });
    }
  }
 }
}
