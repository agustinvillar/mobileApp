import { Component } from '@angular/core';
import { NavController, NavParams, MenuController } from 'ionic-angular';
import { User } from "../../models/user";
import { TableOpening } from "../../models/tableOpening";
import { SwalProvider } from '../../providers/swal/swal';
import { UserProvider } from '../../providers/user/user';
import { TableProvider } from '../../providers/table/table';
import { PaymentProvider } from '../../providers/payment/payment';
import { MOBILE_PAGES } from '../../providers/constants';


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
    private swalProvider: SwalProvider, public userProvider:UserProvider, public tableProvider:TableProvider,
    private paymentProvider: PaymentProvider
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
    this.nav.push(MOBILE_PAGES.REVIEW_STORE_PAGE, {store: store, tableOpening:JSON.parse(JSON.stringify(this.tableProvider.getCurrentTableOpening()))});
    this.setClosedTableQuestion();
   
  }

  backToStart(){
    this.setClosedTableQuestion();
    this.swalProvider.showInfo('¡Gracias por usar Menoo!', 'success', 1200, false, 'swal-auto-width');
    this.nav.setRoot(MOBILE_PAGES.LANDING_PAGE);
  }

  setClosedTableQuestion(){
    this.tableProvider.stopSubscriptionToTableFamily();
    this.userProvider.removeCurrentFamilyFromUser();
    this.tableProvider.setFirsTimeHeard(true);
  }

  seeReceipt() {
    let payment = this.paymentProvider.getPaymentByTableOpeningId(this.tableOpening.id);
    if (payment) {
      this.nav.push(MOBILE_PAGES.MODAL_RECEIPT_DETAILS_PAGE, { payment: payment });
    }
  }
}
