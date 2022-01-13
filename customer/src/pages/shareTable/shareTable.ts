import { Component } from '@angular/core';
import { ModalController, NavController, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs';

import { QR_ACTION_JOIN_TABLE, MENOO_DOWNLOAD_URL, SEMI_BORDER_BOX_IMG } from '../../providers/constants';
import { TableProvider } from '../../providers/table/table';
import { SettingsProvider } from '../../providers/settings/settings';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

import { LandingPage } from '../landing/landing';
import { ModalGuestsPage } from '../modalGuests/modalGuests';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents, Views } from '../../providers/enums';

@Component({
  selector: 'page-shareTable',
  templateUrl: 'shareTable.html'
})
export class ShareTablePage {
  readonly SEMI_BORDER_BOX_IMG: string = SEMI_BORDER_BOX_IMG;

  public tableOpeningFamily: TableOpeningFamily;
  public shortCode: string;
  private prevShortCode: string;
  public qrCode: string;
  private tableSub: Subscription;

  constructor(
    public nav: NavController, public tableProvider: TableProvider, public modalCtrl: ModalController, 
    public settingsProvider: SettingsProvider, public platform: Platform, private analyticsProvider: AnalyticsProvider
  ) {
    this.analyticsProvider.trackPage(Views.SHARE_TABLE);
    this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
    if (this.tableOpeningFamily) {
      this.prevShortCode = this.tableOpeningFamily.shortCode;
      const id = this.tableProvider.getCurrentTableOpeningFamily().id;
      this.settingsProvider.getShareNums().take(1).subscribe(nums => {
        this.qrCode = MENOO_DOWNLOAD_URL + QR_ACTION_JOIN_TABLE + "-" + btoa(id + "_" + this.tableOpeningFamily.tableNumberId);
        this.shortCode = (Math.floor(Math.random() * 900) + 100).toString();
        let stillExists = this.getCode(nums, 900, 100);
        if(stillExists){
          this.getCode(nums, 9000, 1000);
        }
        this.settingsProvider.addShareNums(Number(this.shortCode));
        tableProvider.addCodeToFamily(this.shortCode, this.qrCode).then(res => {
          if (this.prevShortCode) {
            this.settingsProvider.removeShareNum(this.prevShortCode);
          }
        }).catch(()=>{
          this.analyticsProvider.logEvent(LogEvents.ERROR_CODE_TO_FAMILY);
        });
      });

      this.tableSub = this.tableProvider.getTableFamilyFromId(id).subscribe(tf => {
        this.tableOpeningFamily = tf;
      });
    }
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      } else {
        this.nav.setRoot(LandingPage)
      }
    })
  }

  getCode(nums, floor, setDigits){
    let iterationFailSafe = 0;
    while (this.checkIfContained(nums, this.shortCode) && iterationFailSafe<50) {
      this.shortCode = (Math.floor(Math.random() * floor) + setDigits).toString();
      iterationFailSafe++
    }
    return iterationFailSafe == 50;
  }

  checkIfContained(array, num) {
    if (array.numbers) {
      for (let i of array.numbers) {
        if (i == Number(num)) return true;
      }
    }
    return false;
  }

  seeGuests() {
    this.modalCtrl.create(
      ModalGuestsPage, 
      { tableOpeningFamily: this.tableOpeningFamily }, 
      { cssClass: "modal-auto-height" }
    ).present();
  }

  ionViewWillLeave(){
    if (this.tableSub) this.tableSub.unsubscribe();
  }
}


