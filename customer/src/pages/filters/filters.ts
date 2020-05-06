import { Component } from '@angular/core';
import { NavParams, ViewController, Platform, NavController } from 'ionic-angular';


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
  filterFavorites: boolean;
  sort: string;
  
  LOWER_RANGE = 100;
  UPPER_RANGE = 2500;
  dualValue2= {upper: this.UPPER_RANGE, lower: this.LOWER_RANGE};
  

  constructor(public viewCtrl: ViewController, params: NavParams, platform: Platform, public navCtrl: NavController) {
    this.filterOpen = params.get('isOpenFilter');
    this.filterAvailable = params.get('hasAvailabilityFilter');
    platform.registerBackButtonAction(() =>{
        this.navCtrl.pop();
    });

  }

  resetFilters() {
    this.filterOpen = false;
    this.filterAvailable = false;
    this.filterPriceRange = false;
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
    let data = {'availability': this.filterAvailable, 'open': this.filterOpen, 'calification':'4','favorite': this.filterFavorites, 'sort':this.sort, "price":this.filterPriceRange, 'priceRange':this.dualValue2};
    console.log('filter data', data);
    this.viewCtrl.dismiss(data);
  }

}
