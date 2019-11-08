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
      if (!store.availability || !this.checkIfTodayIsClosedDayCalendar(store, time)) {
        return false;
      }
      if (store.open24Hours) {
        return true;
      }
      if (open && closes) {
          let now = moment(time, 'YYYY-MM-DD HH:mm');
          let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
          let beginningTime = moment(open, "HH:mm");
          let endTime = moment(closes, "HH:mm");
          if (endTime.isBefore(beginningTime)) {
            endTime.add(1, "day");
          }
          let currentTime = moment(currentTimeString, "HH:mm");
          return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
      }
      return false;
  }

  checkifCurrentTimeIsBeforeRestaurantMarginTime(store, time) {
      if (store.open24Hours) return true;
      var rightNow = moment(time, 'YYYY-MM-DD HH:mm');
      rightNow = moment(rightNow, "HH:mm");
      var endTime = moment(store.closes, "hh:mm");
      var startTime = moment(store.open, "hh:mm");
      if (!store.openTableMargin) {
        store.openTableMargin = 60;
      }
      var resultOpen2 = -1;
      var resultEnd2 = -1;
      if (store.secondShift) {
        var endTime2 = moment(store.secondCloses, "hh:mm");
        var startTime2 = moment(store.secondOpen, "hh:mm");

        var maxTime2 = endTime2.subtract(store.openTableMargin, 'minutes');
        resultOpen2 = rightNow.diff(startTime2, 'minutes', true);
        resultEnd2 = maxTime2.diff(rightNow, 'minutes', true);

        if (store.secondCloses < store.secondOpen) {
          endTime2.add(1, 'day');
        }
      }
      if (store.closes < store.open) {
        endTime.add(1, 'day');
      }

      var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
      var resultOpen = rightNow.diff(startTime, 'minutes', true);
      var resultEnd = maxTime.diff(rightNow, 'minutes', true);

      return (resultOpen > 0 && resultEnd > 0) || (resultOpen2 > 0 && resultEnd2 > 0);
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
