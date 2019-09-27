import { HomePage} from './../home/home';
import { Component } from '@angular/core';
import { NavController, NavParams, Events } from 'ionic-angular';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { TableProvider } from '../../providers/table/table';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';

@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {
  user:User;

  constructor(public navCtrl: NavController, public navParams: NavParams, public userProvider:UserProvider,
    public tableProvider:TableProvider, public events:Events) {
   this.userProvider.getCurrent().take(1).subscribe( usu => {
    this.user = usu;
    })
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
    this.userProvider.setNavigation(ViewTypes.BOOKING);
    this.navCtrl.setRoot(HomePage, { viewType: ViewTypes.BOOKING });
  }
  scheduledDish() {
    //Plato programado
    this.userProvider.setNavigation(ViewTypes.BOOKING);
    this.navCtrl.setRoot(HomePage, { viewType: ViewTypes.SCHEDULE_DISH });
  }
  eatInRestaurant() {
    //Comer en restaurante
    this.userProvider.setNavigation(ViewTypes.EAT_IN_RESTAURANT);
    this.navCtrl.setRoot(HomePage, { viewType: ViewTypes.EAT_IN_RESTAURANT });
  }
  takeAway() {
    //Takeaway
    this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
    this.navCtrl.setRoot(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }


}
