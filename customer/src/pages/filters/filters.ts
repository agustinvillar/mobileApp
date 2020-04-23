import { Component } from '@angular/core';
import { NavParams, ViewController, Platform, NavController } from 'ionic-angular';
import { SettingsProvider } from '../../providers/settings/settings';


@Component({
  selector: 'page-filters',
  templateUrl: 'filters.html'
})
export class FiltersPage {
  public sorts = [
    {
      id: 1,
      name: "nombre",
      sortName: "name"
    },
    {
      id: 2,
      name: "distancia",
      sortName: "close"
    },
    {
      id: 3,
      name: "calificación",
      sortName: "star"
    },
    {
      id: 4,
      name: "precio",
      sortName: "price"
    }
  ];

  filterOpen :boolean;
  filterAvailable : boolean;
  filterPriceRange: boolean;
  filterHypertensive: boolean;
  filterDiabetic: boolean;
  filterCeliac: boolean;
  filterWifi: boolean;

  sort: string;
  
  LOWER_RANGE = 100;
  UPPER_RANGE = 2500;
  dualValue2= {upper: this.UPPER_RANGE, lower: this.LOWER_RANGE};

  servicesProvided: string[];
  moodInPlace: string[];
  

  constructor(public viewCtrl: ViewController, params: NavParams, platform: Platform, public navCtrl: NavController, public settingProvider: SettingsProvider) {
    this.filterOpen = params.get('isOpenFilter');
    this.filterAvailable = params.get('hasAvailabilityFilter');
    platform.registerBackButtonAction(() =>{
        this.navCtrl.pop();
    });

    this.settingProvider.getServicesProvided().subscribe(ser => {
      this.servicesProvided = ser.Options;
    });

    this.settingProvider.getMoodInPlace().subscribe(mood => {
      this.moodInPlace = mood.Options;
    });

  }

  resetFilters() {
    this.filterOpen = false;
    this.filterAvailable = false;
    this.filterPriceRange = false;
    this.filterHypertensive = false;
    this.filterDiabetic = false;
    this.filterCeliac = false;
    this.sort = '';
    this.resetPriceRange();
  }
  
  resetPriceRange() {
    this.dualValue2 = {
      upper: this.UPPER_RANGE,
      lower: this.LOWER_RANGE
    };
  }

  checkPriceFilter() {
    if (this.dualValue2.lower > this.LOWER_RANGE || this.dualValue2.upper < this.UPPER_RANGE) {
      this.filterPriceRange = true;
    } else {
      this.filterPriceRange = false;
    }
  }

  // hide modal
  dismiss() {
    this.viewCtrl.dismiss('dismiss');
  }

  // apply and hide modal
  applyFilter() {
    this.checkPriceFilter();
    let data = {'availability': this.filterAvailable, 'open': this.filterOpen, 'calification':'4', 'sort':this.sort, "price":this.filterPriceRange, 'priceRange':this.dualValue2, 'hyper': this.filterHypertensive, 'celiac': this.filterCeliac, 'diabetic': this.filterDiabetic};
    this.viewCtrl.dismiss(data);
  }

}
