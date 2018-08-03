import { Component } from '@angular/core';
import { NavController,NavParams,AlertController } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { StoreProvider } from "../../providers/store/store";
import { CategoriesPage } from "../categories/categories";
import moment from 'moment';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-tableOpening',
  templateUrl: 'tableOpening.html'

})
export class TableOpeningPage {

  tableNumber : any;
  customerNumber : any;
  // working days
  myDate: any;
  store: any;
  isOpen : boolean = true;
  customberObservations: string = "";

  constructor(public nav: NavController,public navParams: NavParams, public alertCtrl: AlertController,public tableProvider: TableProvider) {
    this.store = this.navParams.get('store');
    let now = moment();
    let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
    this.myDate = currentTime;
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
  }

  // shows resto details
  openTable(store) {
    if (!this.tableNumber || !this.customerNumber) {
      let alert = this.alertCtrl.create({
        title: 'Atención',
        message: 'Ingresa su mesa y cantidad de personas',
        buttons: ['OK']
      });
      return alert.present();
    }

    if (this.tableNumber <= 0 || this.tableNumber > this.store.tables.length) {
      let alert = this.alertCtrl.create({
        title: 'Mesa Inválida',
        message: 'Su numero de mesa es inválido. Verifique el numero indicado en la mesa.',
        buttons: ['OK']
      });
      return alert.present();
    }

    this.tableProvider.registerTableOpening(store, '', this.tableNumber, this.customerNumber, this.customberObservations);
    this.tableProvider.setTableinUse(store,this.tableNumber);
    this.nav.setRoot(CategoriesPage, {store: store});

  }

  storeIsOpen(open, close) {
    let now = moment();
    let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
    let beginningTime = moment(open,"HH:mm");
    let endTime = moment(close,"HH:mm");
    let currentTime = moment(currentTimeString,"HH:mm");

    let splittedCurrentTime = currentTimeString.split(':')[0];
    let splitedEndTime = close.split(':')[0];

    if (Number(splitedEndTime) < 6 ){
      if (Number(splittedCurrentTime)>6)
      {
        return (beginningTime.isBefore(currentTime));
      }
      else
      {
        return currentTime.isBefore(endTime);
      }
    }
    else
    {
      return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
    }
  }
}
