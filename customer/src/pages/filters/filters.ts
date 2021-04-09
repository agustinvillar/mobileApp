import { Component } from '@angular/core';
import { NavParams, ViewController, Platform, NavController } from 'ionic-angular';
import { SettingsProvider } from '../../providers/settings/settings';
import { Subscription } from 'rxjs';
import { LandingPage } from '../landing/landing';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';


@Component({
  selector: 'page-filters',
  templateUrl: 'filters.html'
})
export class FiltersPage {
  public sorts = [
    {
      id: 1,
      name: "Nombre",
      sortName: "name"
    },
    {
      id: 2,
      name: "Distancia",
      sortName: "close"
    },
    {
      id: 3,
      name: "Calificación",
      sortName: "star"
    },
    {
      id: 4,
      name: "Precio",
      sortName: "price"
    },
    {
      id: 5,
      name: "Favoritos",
      sortName: "fav",
      auth: true
    }
  ];

  allowDelivery: boolean;
  filterDelivery: boolean;
  filterOpen: boolean;
  filterDiscounts: boolean;
  filterAvailable: boolean;
  filterPriceRange: boolean;
  filterFavorites: boolean;
  filterHypertensive: boolean;
  filterDiabetic: boolean;
  filterCeliac: boolean;
  sort: string;
  showServices: boolean;
  showMood: boolean;

  LOWER_RANGE = 100;
  UPPER_RANGE = 2500;
  dualValue2 = { upper: this.UPPER_RANGE, lower: this.LOWER_RANGE };

  servicesProvided: string[];
  moodInPlace: string[];

  servicesFilters: string[] = [];
  moodFilters: string[] = [];

  serviceSubscription: Subscription;
  moodSubscription: Subscription;
  user: User;

  constructor(
    public viewCtrl: ViewController, params: NavParams,private platform: Platform, public navCtrl: NavController, 
    public settingProvider: SettingsProvider, public userProvider: UserProvider, private settingsProvider: SettingsProvider
  ) {
    this.user = this.userProvider.getCurrentUser();
    this.serviceSubscription = this.settingProvider.getServicesProvided().subscribe(ser => {
      this.servicesProvided = ser.Options;
    });

    this.moodSubscription = this.settingProvider.getMoodInPlace().subscribe(mood => {
      this.moodInPlace = mood.Options;
    });

    this.filterOpen = params.get('isOpenFilter');
    this.filterAvailable = params.get('hasAvailabilityFilter');
    
    this.showMood = false;
    this.showServices = false;
    
    this.allowDelivery = params.get('allowDelivery');
    this.filterDelivery = this.allowDelivery ? params.get('isDeliveryFilter') : false;
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if (this.navCtrl.canGoBack()) {
        if (this.navCtrl.canGoBack()) {
          this.navCtrl.pop();
        } else {
          this.navCtrl.setRoot(LandingPage)
        }
      }
    });
  }

  resetFilters() {
    this.filterDelivery = false;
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
    if (this.serviceSubscription) this.serviceSubscription.unsubscribe();
    if (this.moodSubscription) this.moodSubscription.unsubscribe();
  }

  addServiceFilter(service: string) {
    if (this.servicesFilters) {
      if (!this.servicesFilters.includes(service)) {
        this.servicesFilters.push(service);
      } else {
        this.servicesFilters = this.servicesFilters.filter(s => s.toString() !== service.toString());
      }
    }
  }

  addMoodFilter(mood: string) {
    if (this.moodFilters) {
      if (!this.moodFilters.includes(mood)) {
        this.moodFilters.push(mood);
      } else {
        this.moodFilters = this.moodFilters.filter(s => s.toString() !== mood.toString());
      }
    }
  }

  // apply and hide modal
  applyFilter() {
    this.checkPriceFilter();
    let data = { 'availability': this.filterAvailable, 'delivery': this.filterDelivery, 'open': this.filterOpen, 'discounts': this.filterDiscounts, 'calification': '4', 'sort': this.sort, 'priceRange': this.dualValue2, 'hyper': this.filterHypertensive, 'celiac': this.filterCeliac, 'diabetic': this.filterDiabetic, 'services': this.servicesFilters, 'moods': this.moodFilters };
    this.viewCtrl.dismiss(data);
  }

}
