import { Component } from '@angular/core';
import { ViewController } from 'ionic-angular';

import { ErrorLog } from '../../models/ErrorLog';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents, Views } from '../../providers/enums';
import { ERROR_TRY_AGAIN } from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { SettingsProvider } from '../../providers/settings/settings';
import { SwalProvider } from '../../providers/swal/swal';
import { UserProvider } from '../../providers/user/user';

type LocationInput = {
  id: number,
  city: string,
  department: string
}

@Component({
  selector: 'page-select-location',
  templateUrl: 'selectLocation.html',
})
export class SelectLocationPage {  
  locations: LocationInput[];

  constructor(
    private viewCtrl: ViewController, private swalProvider: SwalProvider, private loadingProvider: LoadingProvider, 
    private logProvider: LogProvider, private userProvider: UserProvider, private settingsProvider: SettingsProvider,
    private analyticsProvider: AnalyticsProvider
  ) {

    this.analyticsProvider.trackPage(Views.LOCATION);

    this.locations = [
      {id: 1, city: 'Montevideo', department: 'Montevideo'},
      {id: 2, city: 'Maldonado', department: 'Maldonado'}
    ];
  }

  async selectLocation(location: LocationInput) {
    await this.loadingProvider.present();
    try {
      const user = this.userProvider.getCurrentUser();
      if (user) {
        await this.userProvider.updateCurrentCity(
          user.lat || 0, 
          user.long || 0, 
          location.city, 
          location.department
        );
      } else {
        this.userProvider.setGuestLocation(location.city, location.department);
      }
      await this.settingsProvider.getHomeLists({ city: location.city, department: location.department });
      await this.loadingProvider.dismiss();
      this.viewCtrl.dismiss();
    } catch(e) {
      this.analyticsProvider.logEvent(LogEvents.ERROR_SET_LOCATION);
      await this.loadingProvider.dismiss();
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SelectLocationPage",
        function: "selectLocation SLC213",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
    }
  }

}
