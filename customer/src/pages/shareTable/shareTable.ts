import { Component } from '@angular/core';
import { NavController, Events, NavParams } from 'ionic-angular';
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
  private shortCode: string;
  private qrCode: string;

  constructor(public nav: NavController, public tableProvider: TableProvider, public navParams: NavParams,) {

      this.tableOpeningFamily = this.navParams.get('tableOpeningFamily');
      if(this.tableOpeningFamily){
        let id = this.tableProvider.getCurrentFamilyOpenedId();
        this.qrCode =  btoa(id +"_"+ this.tableOpeningFamily.tableNumberId+"_"+true);
        this.shortCode = (Math.floor(Math.random()*900) + 100).toString();
        tableProvider.addCodeToFamily(this.shortCode,this.qrCode);
      }else{
        this.nav.setRoot(TableOpeningLandingPage);
      }
    }
  }
  
 
