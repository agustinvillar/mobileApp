import { Component } from '@angular/core';
import { AlertController,ViewController,NavParams, MenuController, Platform, NavController } from 'ionic-angular';
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { SwalProvider } from '../../providers/swal/swal';
import { HelpPage } from '../help/help';


@Component({
  selector: 'page-offer',
  templateUrl: 'offer.html'
})

export class OfferPage {
  user: User;
  offerCupons: Array<OfferCupon>;
  userCupons:Array<OfferCupon>;
  fromCheckout:boolean = false;
  selectedCupon : OfferCupon;

  constructor( 
    public userProvider: UserProvider, private swalProvider: SwalProvider, public platform: Platform, 
    public offerCuponProvider: OfferCuponProvider, private alertController: AlertController,
    public viewCtrl: ViewController,public navParams: NavParams, public menuCtrl: MenuController, 
    public nav: NavController
  ) {
    offerCuponProvider.all().subscribe(offerCupons => this.offerCupons = offerCupons);
    platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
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
              this.swalProvider.showInfo('El cupón no es válido', 'error');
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
                this.swalProvider.showInfo('¡Disfruta tu descuento!', 'success', 2000);
              }
              else{
                this.swalProvider.showInfo('Cupón ya utilizado', 'error');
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
      this.swalProvider.showInfo(
        '<p> Código: '+ this.selectedCupon.code + ' </p>'+
        '<p> Descripción: '+ this.selectedCupon.description  + ' </p>'+
        '<p> Descuento: $'+ this.selectedCupon.discountNumber  + ' </p>'+
        '<p> Vence: '+ this.selectedCupon.validUntil + ' </p>', 
        'info'
      );
    }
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

  goToFAQ() {
    this.nav.push(HelpPage);
  }
}
