import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, } from 'ionic-angular';

import Swal from 'sweetalert2'
import { NgxQRCodeModule } from 'ngx-qrcode3';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableProvider } from '../../providers/table/table';
import { Store } from '../../models/store';
declare let swal: any;

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-shareTable',
  templateUrl: 'shareTable.html'
})
export class ShareTablePage {
  public tableOpeningFamily: TableOpeningFamily;

  constructor(public navCtrl: NavController, public navParams: NavParams, public ngxQRCodeModule: NgxQRCodeModule,public tableProvider: TableProvider) {
    this.tableOpeningFamily = tableProvider.getCurrentTableOpeningFamily();
    this.tableOpeningFamily.qrCode =  btoa(this.tableOpeningFamily.id +"_"+ this.tableOpeningFamily.tableNumberId+"_"+true);
    this.tableOpeningFamily.shortCode = +""+ Math.floor(Math.random()*900) + 100;
    tableProvider.updateTableOpeningFamily(this.tableOpeningFamily);
    }
   
  }
  
 
