import { Injectable } from '@angular/core';
import { Platform } from 'ionic-angular';
import { TRACKER_ID } from '../constants';


@Injectable()
export class AnalyticsProvider {
  /**
   * declare firebase
   */
  public firebase: any;


  /**
   * init provider
   * @param platform 
   */
  constructor(public platform: Platform) {
      this.platform.ready().then(() => {
          this.firebase = (<any>window).FirebasePlugin;
      });
  }
  /**
   * Add event analitics 
   * @param action 
   * @param pageName 
   */
  logEvent(action, pageName) {
      if (this.platform.is('cordova')) {
          this.firebase.logEvent(action, {
              content_type: "page_view",
              item_id: pageName
          });
      }
  }
  /**
   * Traking pages google Analytics
   * @param page 
   */
  trackPage(page: string) {
      if (this.platform.is('cordova')) {
          this.firebase.setScreenName(page);
      }
  }
}