import { Component } from '@angular/core';
import { ViewController, NavParams, MenuController, Platform, NavController } from 'ionic-angular';
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { SwalProvider } from '../../providers/swal/swal';
import { HelpPage } from '../help/help';
import { AddCouponPage } from '../addCoupon/addCoupon';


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
    public offerCuponProvider: OfferCuponProvider, public viewCtrl: ViewController,public navParams: NavParams, 
    public menuCtrl: MenuController, public nav: NavController
  ) {
    offerCuponProvider.all().subscribe(offerCupons => this.offerCupons = offerCupons);
    platform.registerBackButtonAction(() =>{
      this.nav.pop();
    });
    this.user = userProvider.getCurrentUser();
    this.userCupons = this.user.offerCupons;
    if(this.userCupons){
      this.userCupons = this.user.offerCupons.filter(e => e.active);
    }
    this.fromCheckout = this.navParams.get('fromCheckout');
    menuCtrl.enable(false);
  }

  removeCoupon() {
    this.viewCtrl.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  cuponInfo(cupon: OfferCupon) {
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

  deleteCupon(cupon: OfferCupon) {
   cupon.active = false;
   this.userProvider.updateOfferCupons(this.user);
  }

  addCupon() {
    this.nav.push(AddCouponPage);
  }

  goToFAQ() {
    this.nav.push(HelpPage);
  }
}
