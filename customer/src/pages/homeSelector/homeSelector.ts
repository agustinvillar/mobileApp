import { LandingPage } from './../landing/landing';
import { Component,ViewChild  } from '@angular/core';
import { NavController,Slides  } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { HomePage } from '../home/home';
import { User } from "../../models/user";
import Swal from 'sweetalert2'
declare let swal: any;
/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-homeSelector',
  templateUrl: 'homeSelector.html'
})


export class HomeSelectorPage {
  // list of restaurant
  public slidesImg = [
    "assets/img/slider/abrir.jpg",
    "assets/img/slider/TA.jpg",
    "assets/img/slider/reservar.jpg",
    "assets/img/slider/reservaPlato.jpg"
  ];

    @ViewChild('slides') slides: Slides;
  slidesImgIndex = 0;
  user: User;
  stores: any;
  backgroundImage = 'assets/img/restaurantes-79.jpg';

  constructor(public nav: NavController,public userProvider: UserProvider) {
      this.user = userProvider.getCurrentUser();
      // if (this.user.firstLogin){
      //   userProvider.removeFirstLogin();
      // }
      // else{
      //   this.goHome();
      // }
      if (!this.user.firstLogin)
      {
        this.goHome();
      }

    }

  goToHome(){
        Swal({
      title: '<strong>Abrir una Mesa</strong>',
      type: 'info',
      html:
        'Desde aquí podras abrir una mesa reservada o no. Simplemente, cuando estes en el restaurante, selecciona el mismo de la lista, y elige abrir mesa. Si tienes una reserva, selecciona la misma.',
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
        'Necesitas tener un pedido pronto y lo queres ir a buscar? Selecciona el restaurante el la lista, y hace el pedido!',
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
      'Buscas reservar mesa en un restaurante? Seleccionalo en la lista, y simplemente seguí los pasos para reservar tu mesa.',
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
      this.userProvider.removeFirstLogin();
      this.nav.setRoot(HomePage);
    }
    else{
      this.slidesImgIndex++;
      this.slides.slideNext();
    }

  }

  goHome(){
    this.nav.setRoot(LandingPage);
  }
}
