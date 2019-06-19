import { Component } from '@angular/core';
import { NavController, NavParams, Events, } from 'ionic-angular';
import { NgxQRCodeModule } from 'ngx-qrcode3';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableProvider } from '../../providers/table/table';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';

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

  constructor(public nav: NavController, public navParams: NavParams, public ngxQRCodeModule: NgxQRCodeModule,
    public tableProvider: TableProvider, public events: Events) {
    tableProvider.getTableFamilyOpenFromUser()
    this.events.subscribe('FoundTableFamily', (res) => {
      this.tableOpeningFamily = res;
      console.log("comparto codigo para esta fam", this.tableOpeningFamily);
      if(this.tableOpeningFamily){
        this.tableOpeningFamily.qrCode =  btoa(this.tableOpeningFamily.id +"_"+ this.tableOpeningFamily.tableNumberId+"_"+true);
        this.tableOpeningFamily.shortCode = (Math.floor(Math.random()*900) + 100).toString();
        tableProvider.updateTableOpeningFamily(this.tableOpeningFamily);
      }else{
        this.nav.setRoot(TableOpeningLandingPage);
      }
      this.events.unsubscribe('FoundTableFamily');
    });
   
    }
   
  }
  
 
