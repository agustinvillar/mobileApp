import { Component } from '@angular/core';
import { NavController, NavParams, MenuController } from 'ionic-angular';
import { User } from "../../models/user";
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { TableOpening } from "../../models/tableOpening";
import { LandingPage } from '../landing/landing';
import { SwalProvider } from '../../providers/swal/swal';
import { UserProvider } from '../../providers/user/user';


@Component({
  selector: 'page-closeTable',
  templateUrl: 'closeTable.html'
})
export class CloseTablePage {
  isEditing = false;
  address: any;
  store: any;
  table: any;
  user: User;
  tableOpening: TableOpening;
  totalToPay = 0;
  payMethod: any;
  consumption: boolean;
  paymentIsCredit: boolean = true;

  constructor(
    public nav: NavController, public navParams: NavParams, public menuCtrl: MenuController, 
    private swalProvider: SwalProvider, public userProvider:UserProvider
  ) {
    this.tableOpening = this.navParams.get('tableOpening');
    this.store = this.navParams.get('store');
    this.consumption = this.navParams.get('consumption');
    if (this.consumption && this.tableOpening.payMethod === 'efectivo'){
      this.paymentIsCredit = false;
    }
  }
  ionViewWillEnter(){
    this.menuCtrl.enable(false);
  }

  feedback(store){
    debugger;
    this.userProvider.updateTableOpened("");
    this.nav.push(ReviewStorePage, {store: store});
  }

  backToStart(){
    debugger;
    this.userProvider.updateTableOpened("");
    this.swalProvider.showInfo('¡Gracias por usar Menoo!', 'success', 1200, false, 'swal-auto-width');
    this.nav.setRoot(LandingPage);
  }

  

}
