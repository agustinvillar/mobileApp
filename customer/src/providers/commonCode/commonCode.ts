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
    if (store.open24Hours) {
      return true;
    }
    return store.availability && this.checkIfDateIsValid(store, time);
  }
  
  checkIfDateIsWithinStoreTime(store, date){
    let now = moment(date, 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted; 
    let closesFormatted;
    let zeroHourFormatted;
    if(store.open24Hours){
      return true;
    }else if(store.secondShift){
      storeOpen = moment(nowFormat+" "+store.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat+" "+store.secondCloses, 'YYYY-MM-DD HH:mm');
      if(store.closes < store.open){
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
      if(nowFormatWithHour>openFormatted && nowFormatWithHour<closesFormatted){
       return true;
      }
    }
    storeOpen = moment(nowFormat+" "+store.open, 'YYYY-MM-DD HH:mm');
    storeCloses = moment(nowFormat+" "+store.closes, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat+" "+'00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm'); 
    if(store.closes < store.open){
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
    if(nowFormatWithHour>openFormatted &&nowFormatWithHour<closesFormatted){
      return true;
    }else if(nowFormatWithHour>zeroHourFormatted &&nowFormatWithHour<closesFormatted){
      return true;
    }
    return false;
  }

  checkIfDateIsValid(store, date){
    let closedDate;
    if(store.closedDays){
      for(let day of store.closedDays){
        closedDate = moment(day.day).format('YYYY-MM-DD')
        if(closedDate == date.format('YYYY-MM-DD')){
          return false;
        }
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
