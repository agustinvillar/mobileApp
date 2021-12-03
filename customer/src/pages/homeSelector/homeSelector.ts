import { LandingPage } from './../landing/landing';
import { Component,ViewChild  } from '@angular/core';
import { NavController,Slides, ViewController, ModalController  } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { User } from "../../models/user";
import { LoadingProvider } from '../../providers/loading/loading';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { TermsAndConditions } from '../termsAndConditions/termsAndConditions';
import { SwalProvider } from '../../providers/swal/swal';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { PrivacyPolicyPage } from '../privacy-policy/privacy-policy';

@Component({
  selector: 'page-homeSelector',
  templateUrl: 'homeSelector.html'
})


export class HomeSelectorPage {
  // list of restaurant
  public slidesData = [
    {
      img: "tutorial_1.svg",
      title: "Reservar mesa",
      description: "Reservá tu mesa en los mejores restaurantes evitando esperas, es fácil, cómodo y seguro."
    },
    {
      img: "tutorial_2.svg",
      title: "Comer en el restaurante",
      description: "Abrir mesa, ordenar comida, pagar, e incluso compartir la cuenta, todo desde la app de Menoo."
    },
    {
      img: "tutorial_3.svg",
      title: "Unirte a una mesa",
      description: "Abrí mesa escaneando el QR o uníte a la mesa de tus amigos para compartir la cuenta."
    },
    {
      img: "tutorial_4.svg",
      title: "Take Away",
      description: "Hacé tu pedido para la hora que vos quieras y pasá a buscarla, ahora tu comida espera por vos."
    }
  ];

  @ViewChild('slides') slides: Slides;
  slidesImgIndex = 0;
  user: User;
  showTutorial: boolean = true;

  constructor(
    public nav: NavController,public userProvider: UserProvider, public loadingProvider:LoadingProvider, private modalController : ModalController,
    public commonCodeProvider: CommonCodeProvider, protected viewCtrl: ViewController, public swalProvider: SwalProvider,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.analyticsProvider.trackPage('OnboardingPage');
    this.user = userProvider.getCurrentUser();
    this.showTutorial = (this.user && this.user.firstLogin) || (!this.user && this.commonCodeProvider.showGuestTutorial());
    if (!this.showTutorial) {            
      this.goHome(); 
    }
    loadingProvider.dismiss();
  }

  skip() {
    this.analyticsProvider.logEvent('mn_acceptTermsAndConditions', 'HOMESELECTOR')
    this.user ? this.userProvider.removeFirstLogin() : this.commonCodeProvider.guestTutorialShown();
    this.goHome();
  }

  goHome() {
    this.nav.setRoot(LandingPage);
  }

  termsAndConditions() {
    this.analyticsProvider.logEvent('mn_seeTermsAndConditions', 'HOMESELECTOR');
    const modal = this.modalController.create(TermsAndConditions);
    modal.present();
  }

  privacyPolicy(){
    this.analyticsProvider.logEvent('mn_seePolicyPrivacy', 'HOMESELECTOR');
    const modal = this.modalController.create(PrivacyPolicyPage);
    modal.present();
  }
}
