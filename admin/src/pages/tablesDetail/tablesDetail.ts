import { Component } from '@angular/core';
import { NavController, NavParams, ActionSheetController, AlertController } from 'ionic-angular';
import { ItemDetailPage } from "../item-detail/item-detail";
import * as firebase from 'firebase';
import { ItemProvider } from "../../providers/item/item";
import { TableProvider } from "../../providers/table/table";
import { Table } from "../../models/table";
import { StoreProvider } from "../../providers/store/store";
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-tablesDetail',
  templateUrl: 'tablesDetail.html',
})
export class TablesDetailPage {
  table: Table;
  isEditing = false;
  defaultTable: Table = {
    storeId: '',
    numberId: 0,
    capacity: 1,
    isBusy: 'N'
  };

  constructor(public nav: NavController, public navParams: NavParams, public actionSheetCtrl: ActionSheetController,
              public itemProvider: ItemProvider, public tableProvider: TableProvider,
              public alertCtrl: AlertController, public storeProvider: StoreProvider) {

    // set current editing table
    if (navParams.get('table')) {
      this.isEditing = true;
      this.table = navParams.get('table');
    } else {
      this.table = this.defaultTable;
      this.table.storeId = this.storeProvider.getCurrent().id;
    }
  }

  // handle form submit
  submit() {
    if (!this.table.numberId) {
      let alert = this.alertCtrl.create({
        message: 'Algunos campos no estan completos!',
        buttons: ['OK']
      });
      return alert.present();
    }

    if (this.isEditing) {
      this.tableProvider.update(this.table.id, this.table);
    } else {
      this.tableProvider.add(this.table);
    }
    this.nav.pop();
  }

}
