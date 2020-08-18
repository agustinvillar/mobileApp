import { LandingPage } from './../landing/landing';
import { Component,ViewChild  } from '@angular/core';
import { NavController,Slides, ViewController, ModalController  } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { User } from "../../models/user";
import Swal from 'sweetalert2'
import { LoadingProvider } from '../../providers/loading/loading';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { InAppBrowserOptions, InAppBrowser } from '@ionic-native/in-app-browser';
import { TermsAndConditions } from '../termsAndConditions/termsAndConditions';
import { SwalProvider } from '../../providers/swal/swal';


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
      description: "Abrí mesa escaneando el QR o unite a la mesa de tus amigos para compartir la cuenta."
    },
    {
      img: "tutorial_4.svg",
      title: "Take Away",
      description: "Hacé tu pedido para la hora que vos quieras y pasá a buscarla, ahora tu comida espera por vos."
    }
  ];

  tearmsAndConditionsWereRead: boolean = false;

  @ViewChild('slides') slides: Slides;
  slidesImgIndex = 0;
  user: User;
  showTutorial: boolean = true;

  constructor(
    public nav: NavController,public userProvider: UserProvider, public loadingProvider:LoadingProvider, private modalController : ModalController,
    public commonCodeProvider: CommonCodeProvider, protected viewCtrl: ViewController, private swalProvider: SwalProvider
  ) {
    this.user = userProvider.getCurrentUser();
    this.showTutorial = (this.user && this.user.firstLogin) || (!this.user && this.commonCodeProvider.showGuestTutorial());
    if (!this.showTutorial) {            
      this.goHome(); 
    }
    loadingProvider.dismiss();
  }

  goToHome(){
        Swal({
      title: '<strong>Abrir una Mesa</strong>',
      type: 'info',
      html:
        'Desde aquí podras abrir una mesa reservada o no. Simplemente escaneando el código QR que hay en las mesas, ya puedes pedir tu plato. Si tienes una reserva, selecciona la misma.',
      showCloseButton: true,
      focusConfirm: false,
      confirmButtonText:
        '<i class="fa fa-thumbs-up"></i> Genial!',
      confirmButtonAriaLabel: 'Thumbs up, great!',
      confirmButtonColor: '#f14c13',
    });

  }

  goToTAHome(){
        Swal({
      title: '<strong>Take Away</strong>',
      type: 'info',
      html:
        '¿Necesitás tener un pedido pronto y lo querés ir a buscar? Seleccioná el restaurante el la lista, y hacé el pedido!',
      showCloseButton: true,
      focusConfirm: false,
      confirmButtonText:
        '<i class="fa fa-thumbs-up"></i> Genial!',
      confirmButtonAriaLabel: 'Thumbs up, great!',
      confirmButtonColor: '#f14c13',
    });
    // this.nav.setRoot(HomePage);
  }

  goToBookings(){
    Swal({
    title: '<strong>Reservar una Mesa</strong>',
    type: 'info',
    html:
      '¿Buscás reservar mesa en un restaurante? Seleccionalo en la lista, y haz tu reserva. ¡También podes pre ordenar tu plato!',
    showCloseButton: true,
    focusConfirm: false,
    confirmButtonText:
      '<i class="fa fa-thumbs-up"></i> Genial!',
    confirmButtonAriaLabel: 'Thumbs up, great!',
    confirmButtonColor: '#f14c13',
  });
    // this.nav.setRoot(SelectBookingPage);
  }

  goToBookingOrder(){
  //     Swal({
  //   type: 'error',
  //   title: '<strong>Oops...</strong>',
  //   html: 'De momento no se puede reservar plato!',
  //   showConfirmButton: false,
  //   timer: 1500
  // });
      Swal({
    title: '<strong>Reservar Plato</strong>',
    type: 'info',
    html:
      'En Menoo podes reservar un plato siempre que tengas una reserva, de manera que tu plato estará pronto al momento que llegues al restaurante.',
    showCloseButton: true,
    focusConfirm: false,
    confirmButtonText:
      '<i class="fa fa-thumbs-up"></i> Genial!',
    confirmButtonAriaLabel: 'Thumbs up, great!',
    confirmButtonColor: '#f14c13',
    });
  }

  next(){
    if (this.slides.isEnd()){
      if(this.tearmsAndConditionsWereRead){
        this.userProvider.removeFirstLogin();
        this.nav.setRoot(LandingPage);
      } else {
        this.swalProvider.showInfo('Se deben leer los términos y condiciones para continuar', 'error');
      }
    }
    else{
      this.slidesImgIndex++;
      this.slides.slideNext();
    }
  }

  skip() {
    if(this.tearmsAndConditionsWereRead){
      this.user ? this.userProvider.removeFirstLogin() : this.commonCodeProvider.guestTutorialShown();
      this.nav.setRoot(LandingPage);
    } else {
      this.swalProvider.showInfo('Se deben leer los términos y condiciones para continuar', 'error');
    }
  }

  goHome(){
    this.nav.setRoot(LandingPage);
  }

  termsAndConditions(){
    const modal = this.modalController.create(TermsAndConditions);
    modal.onDidDismiss((loaded: boolean) => {
      this.tearmsAndConditionsWereRead = loaded;
    });
    modal.present();
  }
}
