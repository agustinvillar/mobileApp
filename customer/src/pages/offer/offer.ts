import { Component } from '@angular/core';
import { AlertController,ViewController,NavParams, MenuController, Platform, NavController, ModalController } from 'ionic-angular';
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import Swal from 'sweetalert2'
import { SendCodePhonePage } from '../verificate-number-phone/verificate-number-phone';
declare let swal: any;


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-offer',
  templateUrl: 'offer.html'
})
export class OfferPage {

  // items
  user: User;
  offerCupons: Array<OfferCupon>;
  userCupons:Array<OfferCupon>;
  fromCheckout:boolean = false;
  selectedCupon : OfferCupon;

  constructor(public userProvider: UserProvider, public modalCtrl : ModalController,
    public offerCuponProvider: OfferCuponProvider, private alertController: AlertController,public viewCtrl: ViewController,
    public navParams: NavParams, public menuCtrl: MenuController, public platform: Platform, public nav: NavController) {
    offerCuponProvider.all().subscribe(offerCupons => this.offerCupons = offerCupons);

    this.user = userProvider.getCurrentUser();
    this.userCupons = this.user.offerCupons;
    if(this.userCupons){
      this.userCupons = this.user.offerCupons.filter(e => e.active);
    }
    this.fromCheckout = this.navParams.get('fromCheckout');
    menuCtrl.enable(false);
  }

  removeCoupon()
  {
    this.viewCtrl.dismiss();
  }
  addCupon() {
   
    this.platform.registerBackButtonAction(() =>{
      prompt.dismiss();
    })
    let prompt = this.alertController.create({
      title: 'Ingrese Código',
      message: "",
      inputs: [
        {
          name: 'code',
          value: '',
          type: 'string'
        },
      ],
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
          }
        },
        {
          text: 'Confirmar',
          handler: data => {
            let validCupon = this.offerCupons.find(e => e.code.toUpperCase() === data.code.toUpperCase());

            if (validCupon == undefined){
              Swal({
                type: 'error',
                title: 'El cupón no es válido',
                showConfirmButton: false,
                timer: 1200
              });
            }
            else{
              let sameCupon;
              if(this.user.offerCupons){
                 sameCupon = this.user.offerCupons.find(e => e.id === validCupon.id);
              }else{
                this.user.offerCupons = new Array<OfferCupon>();
                this.userProvider.updateOfferCupons(this.user);
              }
              if (sameCupon == undefined){
                this.user.offerCupons.push(validCupon);
                this.userCupons = this.user.offerCupons.filter(e => e.active);
                this.userProvider.updateOfferCupons(this.user);
                Swal({
                  type: 'success',
                  title: 'Disfruta tu descruento',
                  showConfirmButton: false,
                  timer: 1200
                });
              }
              else{
                Swal({
                  type: 'error',
                  title: 'Cupón ya utilizado',
                  showConfirmButton: false,
                  timer: 1200
                });
            }
          }
          }
        }
      ]
    });

    prompt.present();
    prompt.onDidDismiss(() =>{
      this.platform.registerBackButtonAction(() =>{
        this.nav.pop();
      });
    })
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  cuponInfo(cupon: OfferCupon){
    this.selectedCupon = cupon;
    if(!this.fromCheckout){
      Swal({
      title:'<span style="color:#f14c13">Tu Cupón<span>',
      type:'info',
      html:
        '<p> Código: '+ this.selectedCupon.code + ' </p>'+
        '<p> Descripción: '+ this.selectedCupon.description  + ' </p>'+
        '<p> Descuento: $'+ this.selectedCupon.discountNumber  + ' </p>'+
        '<p> Vence: '+ this.selectedCupon.validUntil + ' </p>',
        confirmButtonText:
          '<i class="fa fa-thumbs-up roundedButton"></i> Genial!',
        confirmButtonColor: '#f14c13',

  })
  }
    // this.myRef.instance.show();
    // loading.dismiss();
  }

  // apply and hide modal
  selectCupon(cupon: OfferCupon) {
    if(this.fromCheckout){
      this.viewCtrl.dismiss(cupon);
    }
  }

  deleteCupon(cupon: OfferCupon){
   cupon.active = false;
   this.userProvider.updateOfferCupons(this.user);
  }
}
