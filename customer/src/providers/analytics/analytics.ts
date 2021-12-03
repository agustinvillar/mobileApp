import { Injectable } from '@angular/core';
import { Platform, App } from 'ionic-angular';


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
            this.firebase = ( < any > window).FirebasePlugin;
        });
    }
    /**
     * Add event analitics 
     * @param action 
     */
    logEvent(action) {
        if (this.platform.is('cordova')) {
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
        if (this.platform.is('cordova')) {
            if (page != '') {
                this.firebase.setScreenName(page)
            } else {
                this.firebase.setScreenName(this.getCurrentComponent())
            };
        }
    }
    /**
     * get current component
     * @returns 
     */
    getCurrentComponent() {
        return this.app.getActiveNav()._views[this.app.getActiveNav()._views.length - 1].component.name;
    }
}