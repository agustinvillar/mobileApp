import { Component } from '@angular/core';
import { NavController, ActionSheetController } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { ItemProvider } from "../../providers/item/item";
import { Table } from "../../models/table";
import { TablesDetailPage } from "../tablesDetail/tablesDetail";

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-tables',
  templateUrl: 'tables.html',
})
export class TablesPage {
  tables: Array<Table>;
  tablesCount:any;
  // myCallbackFunction = function(_params) {
  //   return new Promise((resolve, reject) => {
  //           resolve();
  //       });
  //     };

  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
              public tableProvider: TableProvider, public itemProvider: ItemProvider) {
    tableProvider.all().subscribe(cats => {
      this.tables = cats;
    });
    console.log("entro a las mesas");
  }

  // view table detail
  viewCat(cat) {
    this.nav.push(TablesDetailPage, {table: cat});
  }

  // go to add table page
  addCat() {
    this.nav.push(TablesDetailPage, {tablesCunt: this.tables.length});
  }



  // show options
  showOptions(table) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Action',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            // remove table
            this.tableProvider.remove(table.id).then(() => {
              this.itemProvider.removeByCategory(table.id);
            });
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          }
        }
      ]
    });
    actionSheet.present();
  }
}
