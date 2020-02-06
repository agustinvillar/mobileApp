import { Injectable } from '@angular/core';
import moment from 'moment';
import { GeneralProvider } from '../API/general/general';
import { UserProvider } from '../user/user';
import { Store } from '../../models/store';
import { DaySchedule } from '../../models/daySchedule';

@Injectable()
export class CommonCodeProvider {
  dayOpenStatusText: any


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

  storeIsOpen(store, time) {
    time = moment(time, 'YYYY-MM-DD HH:mm');
    this.dayOpenStatusText = false;
    return store.availability && this.checkIfDateIsValid(store, time);
  }

  checkIfDateIsWithinStoreTime(day: DaySchedule, date) {
    let now = moment(date, 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted;
    let closesFormatted;
    let zeroHourFormatted;
    if (day.firstOpen) {
      this.dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h";
    }
    if (day.open24Hours) {
      this.dayOpenStatusText = '24 Horas'
      return this.dayOpenStatusText;
    } else if (day.secondShift) {
      storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
      if (day.firstCloses < day.firstOpen && now > storeOpen) {
          storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      this.dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h y de " + day.secondOpen + "h a " + day.secondCloses + "h";
      if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
        return this.dayOpenStatusText;
      }
    }
    storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm');
    storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat + " " + '00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    if (day.firstCloses < day.firstOpen && now > storeOpen) {
        storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
    if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
      return this.dayOpenStatusText;
    } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
      return this.dayOpenStatusText;
    }
    return false;
  }

  getText(){
    return this.dayOpenStatusText;
  }

  checkIfDateIsValid(store, date) {
    if (store.closedDays && store.closedDays.length != 0) {
      for (let mom of store.closedDays) {
        if (date.format("YYYY-MM-DD") == moment(mom.day).format("YYYY-MM-DD")) {
          this.dayOpenStatusText = 'El restaurante esta errado por hoy';
          return false;
        }
      }
    }
    let i = date.day();
    if(!store.daysSchedule || !store.daysSchedule[i-1]){
      this.dayOpenStatusText = 'El restaurante esta errado por hoy';
      return false;
    }
    return this.checkIfDateIsWithinStoreTime(store.daysSchedule[i-1], date);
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
  concatArray(array1, array2){
    for(let item of array2){
      array1.push(item);
    }
    return array1;
  }
  getDayOfWeek(num){
    if(num==0){
      return 6;
    }
    if(num==7){
      return 0;
    }
    return num-1;
  }

}
