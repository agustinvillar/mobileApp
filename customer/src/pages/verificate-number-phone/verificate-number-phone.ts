import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { API_URL } from '../../app/app.module';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import { BuiltinType } from '@angular/compiler/src/output/output_ast';
import { UserProvider } from '../../providers/user/user';

@Component({
  selector: 'page-verificate-number-phone',
  templateUrl: 'verificate-number-phone.html',
})
export class SendCodePhonePage {

  phoneNumber = this.userProv.currentUser.phone;
  code: string
  error: any;
  retrievedNumber: boolean;
  Authorized: boolean = false;
  constructor(public navCtrl: NavController, public navParams: NavParams, public httpClient: HttpClient,
    public viewCtrl: ViewController, private userProv: UserProvider, private generalProvider: GeneralProvider, private loader: LoadingProvider) {
  }


  sendCodeNumber() {
    const regular = /^09[0-9]{7}$/;
    const regular1 = /^.+598[0-9]{8}$/;
    if (regular.test(this.phoneNumber) || regular1.test(this.phoneNumber)){
      if (regular.test(this.phoneNumber)){
        this.phoneNumber = "+598" + this.phoneNumber.substring(1,9)
      }
      this.loader.present("Cargando...");
      this.generalProvider.sendCodeNumber(this.phoneNumber, this.userProv.currentUser.email).then(() => {
        this.retrievedNumber = true;
        this.loader.dismiss();
      }).catch(error => {
        console.log('erororororooror', error);
        this.loader.dismiss();
        Swal({
          title: "Ocurrio un problema!",
          html: 'Al parecer ocurrio un error desonocido. Intentelo mas tarde, nuestro equipo tecnico esta trabajando para solucionar el problema.' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsR" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'OK' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
          allowOutsideClick: true,
        });
        let btn = document.getElementById("btnGiveOptionsR");
        btn.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      });
    }
    else{
      
      Swal({
        title: "Usuario incorrecto!",
        html: 'Por favor ingrese un numero telefonico valido. <br> con formato: +598 xx xxx xxx o 09x xxx xxx . <br> Gracias!  ' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsR" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Reintentar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
        allowOutsideClick: true,
      });
      let btn = document.getElementById("btnGiveOptionsR");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
  }

  verificateNumber() {
    this.loader.present("Cargando...");
    this.userProv.verificateNumber(this.phoneNumber, this.code).then(() => {
      this.Authorized = true;
      Swal({
        title: "Usuario verificado!",
        html: 'Codigo verificado correctamente, gracias.' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'OK' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
        allowOutsideClick: true,
      });
      let btn = document.getElementById("btnGiveOptionsOk");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
        this.viewCtrl.dismiss();
      });
      (err) => {
        this.Authorized = false;
        Swal({
          title: "Usuario incorrecto!",
          html: 'Codigo incorrecto, por favor intente nuevamente.' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsR" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Reintentar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
          allowOutsideClick: true,
        });
        let btn = document.getElementById("btnGiveOptionsR");
        btn.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      }

      this.loader.dismiss();
    }).catch(error => {
      this.loader.dismiss();
    });
  }

  goback(){
    this.retrievedNumber = false;
  }

}
