import { Component,ViewChild  } from '@angular/core';
import { NavController,Slides  } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { User } from "../../models/user";
import Swal from 'sweetalert2'
import { LoadingProvider } from '../../providers/loading/loading';
import { MOBILE_PAGES } from '../../providers/constants';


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
      description: "Reserva tu mesa en los mejores restaurantes evitando esperas, es fácil, cómodo y seguro."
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

  constructor(public nav: NavController,public userProvider: UserProvider, loadingProvider:LoadingProvider) {
      this.user = userProvider.getCurrentUser();
      if (!this.user.firstLogin)
      {
        this.goHome();
      }
      loadingProvider.dismiss();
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
      this.nav.setRoot(MOBILE_PAGES.LANDING_PAGE);
    }
    else{
      this.slidesImgIndex++;
      this.slides.slideNext();
    }
  }

  skip() {
    this.userProvider.removeFirstLogin();
    this.nav.setRoot(MOBILE_PAGES.LANDING_PAGE);
  }

  goHome(){
    this.nav.setRoot(MOBILE_PAGES.LANDING_PAGE);
  }
}
