import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { UserProvider } from '../../providers/user/user';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { TableProvider } from '../../providers/table/table';
import Swal from 'sweetalert2'
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { TableOpening } from '../../models/tableOpening';

/**
 * Generated class for the ModalPayForAllPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-pay-for-all',
  templateUrl: 'modal-pay-for-all.html',
})
export class ModalPayForAllPage {
  tableOpeningFamily: TableOpeningFamily;
  allOtherOrders: Array<Order>;
  userId: string;
  shownDescriptions: Array<string> = [];
  loaded;
  tableOpening:TableOpening;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public userProvider: UserProvider, public viewCtrl: ViewController,
    public orderProvider: OrderProvider, public tableProvider: TableProvider,
    public swalProvider: SwalProvider, public loadingProvider: LoadingProvider) {
    this.loaded = false;
    this.tableOpeningFamily = this.navParams.get('tableOpeningFamily');
    this.tableOpening = this.navParams.get('tableOpening');
    this.userId = this.userProvider.getUid();
    this.orderProvider.familyOrdersSubject.subscribe(res => {
      this.orderProvider.getFamilyOrders(this.tableOpeningFamily, res);
      this.allOtherOrders = this.orderProvider.filterOtherPeopleOrders(res);
      this.tableProvider.calculateTotalToPayFamily(this.tableOpeningFamily);
      this.loaded = true;
      this.loadingProvider.dismiss();
    });
  }

  ionViewDidLoad() {

  }



  dismiss() {
    this.viewCtrl.dismiss();
  }

  showDescription(orderNumber: string) {
    return this.shownDescriptions.indexOf(orderNumber) !== -1;
  }
  toggleDescription(orderNumber: string) {
    if (this.showDescription(orderNumber)) {
      this.shownDescriptions = this.shownDescriptions.filter(order => {
        return order !== orderNumber;
      });
    } else {
      this.shownDescriptions.push(orderNumber);
    }
  };

  acceptAll() {
    let text = "<p>Si desea hacerse cargo de la cuenta presione aceptar.</p>";

    this.swalProvider.showConfirm(
      'Aceptar',
      'btnAceptPayForAll',
      'Volver',
      'btnGiveOptionsBack',
      'Desea pagar por todos?',
      text,
      'warning'
    );

    let btn = document.getElementById("btnGiveOptionsBack");
    btn.addEventListener("click", () => {
      Swal.close();
    });
    let btn2 = document.getElementById("btnAceptPayForAll");
    btn2.addEventListener("click", () => {
      this.tableProvider.transactionPayAll(this.tableOpening, true).then(res=>{
        this.viewCtrl.dismiss({ accepted: true, tableFamily: this.tableOpeningFamily });
        Swal.close();
      });
    });
  }

}
