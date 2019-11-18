import { Injectable } from '@angular/core';
import moment from 'moment';
import { GeneralProvider } from '../API/general/general';
import { UserProvider } from '../user/user';
import { Store } from '../../models/store';

@Injectable()
export class CommonCodeProvider {


  constructor() {

  }

  capitalize(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  checkIfTodayIsClosedDayCalendar(store, time) {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let dif;
      if (store.closedDays && store.closedDays.length != 0) {
        for (let mom of store.closedDays) {
          if (now.format("YYYY-MM-DD") == moment(mom.day).format("YYYY-MM-DD")) {
            return false;
          }
        }
      }
      return true;
  }

  storeIsOpen(open, closes, store,time) {
    time = moment(time, 'YYYY-MM-DD HH:mm')
      if (!store.open24Hours && (!store.availability || !this.checkIfDateIsValid(store, time))) {
        return false;
      }
      if (store.open24Hours) {
        return true;
      }
  }


  checkIfDateIsWithinStoreTime(store, date){
    if(store.open24Hours) return true;
    var mom = moment().format('YYYY-MM-DD');
    var endTime = moment(mom+" "+store.closes, "YYYY-MM-DD HH:mm");
    var startTime = moment(mom+" "+store.open,  "YYYY-MM-DD HH:mm");
    if (!store.openTableMargin) {
      store.openTableMargin = 60;
    }
    date.add(store.stay, 'minutes');
    var resultOpen2 = -1;
    var resultEnd2 = -1;
    if (store.secondShift) {
      var endTime2 = moment(mom+" "+store.secondCloses, "YYYY-MM-DD HH:mm");
      var startTime2 = moment(mom+" "+store.secondOpen, "YYYY-MM-DD HH:mm");

      var maxTime2 = endTime2.subtract(store.openTableMargin, 'minutes');
      resultOpen2 = date.diff(startTime2, 'minutes', true);
      resultEnd2 = maxTime2.diff(date, 'minutes', true);

      if (store.secondCloses < store.secondOpen) {
        endTime2.add(1, 'day');
      }
    }
    if (store.closes < store.open) {
      endTime.add(1, 'day');
    }

    var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
    var resultOpen = date.diff(startTime, 'minutes', true);
    var resultEnd = maxTime.diff(date, 'minutes', true);

    return (resultOpen > 0 && resultEnd > 0) || (resultOpen2 > 0 && resultEnd2 > 0);
  }

  checkIfDateIsValid(store, date){
    let closedDate;
    for(let day of store.closedDays){
      closedDate = moment(day.day).format('YYYY-MM-DD')
      if(closedDate == date.format('YYYY-MM-DD')){
        return false;
      }
    }
    return this.checkIfDateIsWithinStoreTime(store, date);
  }

  storeHasActiveItems(store: Store) {
    let hasActiveItems = false;
    store.categoryStore.forEach(category => {
      if (category.itemActiveCount > 0) {        
        hasActiveItems = true;
      }
    });
    return hasActiveItems;
  }

}
