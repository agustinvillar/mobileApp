import {Component} from '@angular/core';
import {NavController, NavParams, ViewController} from 'ionic-angular';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-filters',
  templateUrl: 'filters.html'
})
export class FiltersPage {
  public sorts = [
    {
      id: 1,
      icon: "restaurant",
      name: "Nombre",
      active: "",
      sortDirection: false,
      sortAsc: false
    },
    {
      id: 2,
      icon: "ios-pin-outline",
      name: "Distancia",
      active: "",
      sortDirection: false,
      sortAsc: false
    },
    {
      id: 3,
      icon: "star-outline",
      name: "Puntaje",
      active: "",
      sortDirection: false,
      sortAsc: false
    },
    {
      id: 4,
      icon: "logo-usd",
      name: "Precios",
      active: "",
      sortDirection: false,
      sortAsc: false
    }
  ];

  isOpen :any;
  hasAvailability : any;
  fTakeAway: any;
  sort: any;


  constructor(public nav: NavController, public viewCtrl: ViewController, params: NavParams) {
    console.log(params.get('isOpenFilter'));
    console.log(params.get('hasAvailabilityFilter'));
    console.log(params.get('orderFilter'));
    this.isOpen = params.get('isOpenFilter');
    this.hasAvailability = params.get('hasAvailabilityFilter');
    this.sort = params.get('orderFilter');
    this.setSortActive(this.sort);
  }

  setSortActive(sortName){
    for (var i = 0; i < this.sorts.length; i++) {
      if (this.sorts[i].name == sortName) {
        this.sorts[i].active = 'active';
        console.log('el ordenamiento activo ahora es ', this.sorts[i].name);
      } else {
        this.sorts[i].active = '';
      }
    }
  }
  // choose sort by...
  chooseSort(sort) {
    // if this sort already active
    if (sort.active === 'active') {
      // toggle sort direction
      sort.sortAsc = !sort.sortAsc
    } else {
      for (var i = 0; i < this.sorts.length; i++) {
        if (this.sorts[i].id == sort.id) {
          this.sorts[i].active = 'active';
          this.sort = this.sorts[i].name;
        } else {
          this.sorts[i].active = '';
        }
      }
    }
  }

  openChanged(e:any){
    this.isOpen = e.checked;
  }

  availabilityChanged(e:any){
      this.hasAvailability = e.checked;
  }

  takeAwayChanged(e:any){
    this.fTakeAway = e.checked;
  }


  // hide modal
  dismiss() {
    this.viewCtrl.dismiss('dismiss':true);
  }

  // apply and hide modal
  applyFilter() {
    let data = {  'availability': this.hasAvailability, 'open': this.isOpen, 'calification':'4', 'sort':this.sort, 'takeAway': this.fTakeAway};
    this.viewCtrl.dismiss(data);
  }


}
