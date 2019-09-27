import { HomePage} from './../home/home';
import { Component } from '@angular/core';
import { NavController, NavParams, Events } from 'ionic-angular';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import Swal from 'sweetalert2'
import { SelectBookingPage } from '../selectBooking/selectBooking';
import { TableProvider } from '../../providers/table/table';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';

@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {
  user:User;
  blockBook:boolean;

  constructor(public navCtrl: NavController, public navParams: NavParams, public userProvider:UserProvider,
    public tableProvider:TableProvider, public events:Events, public bookingProvider:BookingProvider) {
   this.userProvider.getCurrent().take(1).subscribe( usu => {
    this.user = usu;
    });
    this.blockBook = false;
    this.checkBook();
  }

  checkBook(){
    this.bookingProvider.checkBookingCalendars().then(res => {
      if(res){
        this.blockBook = true;
        Swal({
          type: 'info',
          title: 'Reserva cercana',
          html: 'Deseas abrir una mesa ahora o confirmar estadia? si no confirma 30 minutos pasada la hora de la reserva se le cobraran cargos extra '+
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Salir' + '</button>' +
          '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Ver mi reserva' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnGiveOptionsOk");
        btn.addEventListener("click", (e:Event) => {
          this.navCtrl.push(SelectBookingPage);
          Swal.close();
        });
        let btn2 = document.getElementById("btnGiveOptionsCancel");
        btn2.addEventListener("click", (e:Event) => {
          Swal.close();
        });
      }
    });
  }
  ionViewWillEnter(){
    let fam = this.tableProvider.getCurrentTableOpeningFamily();
    if(fam){
      this.tableProvider.getThisUsersTableOpeningInFamily();
      this.events.subscribe('FoundCurrentTableOpening', (openedTable) => {
        this.navCtrl.setRoot(TableOpeningLandingPage, { tableOpening: openedTable, tableOpeningFamily: fam });
        this.events.unsubscribe('FoundCurrentTableOpening');
      });
    }
  }

  booking() {
    //Reservar mesa
    this.checkBook();
    if(!this.blockBook){
      this.userProvider.setNavigation(ViewTypes.BOOKING);
      this.navCtrl.setRoot(HomePage, { viewType: ViewTypes.BOOKING });
    }
  }
  scheduledDish() {
    //Plato programado
    this.userProvider.setNavigation(ViewTypes.BOOKING);
    this.navCtrl.setRoot(HomePage, { viewType: ViewTypes.SCHEDULE_DISH });
  }
  eatInRestaurant() {
    //Comer en restaurante
    this.checkBook();
    if(!this.blockBook){
      this.userProvider.setNavigation(ViewTypes.EAT_IN_RESTAURANT);
      this.navCtrl.setRoot(HomePage, { viewType: ViewTypes.EAT_IN_RESTAURANT });
    }
  }
  takeAway() {
    //Takeaway
    this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
    this.navCtrl.setRoot(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }


}
