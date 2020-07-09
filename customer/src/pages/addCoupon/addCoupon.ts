import { Component } from '@angular/core';
import { MenuController, Platform, NavController } from 'ionic-angular';
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { LandingPage } from '../landing/landing';


@Component({
  selector: 'page-addCoupon',
  templateUrl: 'addCoupon.html'
})

export class AddCouponPage {
  user: User;
  offerCupons: Array<OfferCupon>;
  userCupons: Array<OfferCupon>;
  code: string;
  subscription: Subscription;

  constructor(
    public userProvider: UserProvider, private swalProvider: SwalProvider, public platform: Platform,
    public offerCuponProvider: OfferCuponProvider, public menuCtrl: MenuController, public nav: NavController,
    public loadingProvider: LoadingProvider
  ) {
    this.subscription = offerCuponProvider.all().subscribe(offerCupons => this.offerCupons = offerCupons);
    this.user = userProvider.getCurrentUser();
    this.userCupons = this.user.offerCupons;
    if (this.userCupons) {
      this.userCupons = this.user.offerCupons.filter(e => e.active);
    }
    menuCtrl.enable(false);
  }

  ionViewWillLeave() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      } else {
        this.nav.setRoot(LandingPage)
      }
    });
  }

  addCupon() {
    let validCupon = this.offerCupons.find(e => e.code.toUpperCase() === this.code.toUpperCase());

    if (validCupon == undefined) {
      this.swalProvider.showInfo('Cupón inválido', 'error');
    } else {
      let sameCupon;
      if (this.user.offerCupons) {
        sameCupon = this.user.offerCupons.find(e => e.id === validCupon.id);
      } else {
        this.user.offerCupons = new Array<OfferCupon>();
        this.userProvider.updateOfferCupons(this.user);
      }

      if (sameCupon == undefined) {
        this.loadingProvider.present();
        this.user.offerCupons.push(validCupon);
        this.userCupons = this.user.offerCupons.filter(e => e.active);
        this.userProvider.updateOfferCupons(this.user).then(() => {
          this.loadingProvider.dismiss();
          this.swalProvider.showInfo('¡Disfruta tu descuento!', 'success', 2000);
          this.nav.pop();
        });
      } else {
        this.swalProvider.showInfo('Cupón ya utilizado', 'error');
      }
    }
  }
}
