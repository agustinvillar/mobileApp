import { Injectable } from '@angular/core';
import { Platform, App } from 'ionic-angular';
import { BUILD_TYPE } from '../constants';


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
    constructor(public platform: Platform, public app: App) {
        this.platform.ready().then(() => {
            this.firebase = (<any>window).FirebasePlugin;
        });
    }
    /**
     * Add event analitics 
     * @param action 
     */
    logEvent(action) {
        if (this.platform.is('cordova') && BUILD_TYPE=='PRODUCTION') {
            this.firebase.logEvent(action, {
                content_type: "page_view",
                item_id: this.getCurrentComponent()
            });
        }
    }
    /**
     * Traking page active analytics
     * @param page 
     */
    trackPage(page: string = '') {
        if (this.platform.is('cordova') && BUILD_TYPE=='PRODUCTION') {
                this.firebase.setScreenName(page)
        }
    }
    /**
     * get current component
     * @returns 
     */
    getCurrentComponent() {
        if(this.app.getActiveNavs()[0]._views.length>0){
            return this.app.getActiveNavs()[0]._views[this.app.getActiveNavs()[0]._views.length - 1].component.name;
        }
        return 'AppComponent';
      
    }
}