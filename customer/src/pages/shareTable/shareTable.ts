import { Component } from '@angular/core';
import { NavController, Events, NavParams, Platform } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableProvider } from '../../providers/table/table';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { SettingsProvider } from '../../providers/settings/settings';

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

  constructor(public nav: NavController, public tableProvider: TableProvider, 
    public navParams: NavParams, public settingsProvider:SettingsProvider, public platform: Platform) {

      this.tableOpeningFamily = this.navParams.get('tableOpeningFamily');
      if(this.tableOpeningFamily){
        let id = this.tableProvider.getCurrentFamilyOpenedId();
        this.settingsProvider.getShareNums().take(1).subscribe(nums => {
          let array:any = nums;
          this.qrCode =  "https://www.menoo.com.uy/download.html?" + btoa(id +"_"+ this.tableOpeningFamily.tableNumberId+"_"+true);
          this.shortCode = (Math.floor(Math.random()*900) + 100).toString();
          while(this.checkIfContained(nums, this.shortCode)){
            this.shortCode = (Math.floor(Math.random()*900) + 100).toString();
          }
          this.settingsProvider.addShareNums(Number(this.shortCode));
          tableProvider.addCodeToFamily(this.shortCode,this.qrCode);
        });
      }else{
        this.nav.push(TableOpeningLandingPage);
      }
    }

    checkIfContained(array, num){
      for(let i of array.numbers){
        if(i==Number(num)) return true;
      }
      return false;
    }

    ionViewWillEnter(){
      this.platform.registerBackButtonAction(() =>{
        this.nav.pop();
      })
    }
  }
  
 
