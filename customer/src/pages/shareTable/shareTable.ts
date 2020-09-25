import { Component } from '@angular/core';
import { NavController, NavParams, Platform } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableProvider } from '../../providers/table/table';
import { SettingsProvider } from '../../providers/settings/settings';
import { LandingPage } from '../landing/landing';
import { QR_ACTION_JOIN_TABLE, MENOO_DOWNLOAD_URL } from '../../providers/constants';

@Component({
  selector: 'page-shareTable',
  templateUrl: 'shareTable.html'
})
export class ShareTablePage {
  public tableOpeningFamily: TableOpeningFamily;
  private shortCode: string;
  private prevShortCode: string;
  private qrCode: string;

  constructor(public nav: NavController, public tableProvider: TableProvider,
    public navParams: NavParams, public settingsProvider: SettingsProvider, public platform: Platform) {
    this.shareTableMain();
  }

  shareTableMain() {
    this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
    if (this.tableOpeningFamily) {
      this.prevShortCode = this.tableOpeningFamily.shortCode;
      let id = this.tableProvider.getCurrentTableOpeningFamily().id;
      this.settingsProvider.getShareNums().take(1).subscribe(nums => {
        this.qrCode = MENOO_DOWNLOAD_URL + QR_ACTION_JOIN_TABLE + "-" + btoa(id + "_" + this.tableOpeningFamily.tableNumberId);
        this.shortCode = (Math.floor(Math.random() * 900) + 100).toString();
        while (this.checkIfContained(nums, this.shortCode)) {
          this.shortCode = (Math.floor(Math.random() * 900) + 100).toString();
        }
        this.settingsProvider.addShareNums(Number(this.shortCode));
        this.tableProvider.addCodeToFamily(this.shortCode, this.qrCode).then(() => {
          if (this.prevShortCode) {
            this.settingsProvider.removeShareNum(this.prevShortCode);
          }
        });
      });
    }
  }

  checkIfContained(array, num) {
    if (array.numbers) {
      for (let i of array.numbers) {
        if (i == Number(num)) return true;
      }
    }
    return false;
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
}


