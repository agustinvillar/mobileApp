import { Injectable } from '@angular/core';
import moment from 'moment';
import { Store } from '../../models/store';
import { DaySchedule } from '../../models/daySchedule';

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

  storeIsOpen(store, time) {
    time = moment(time, 'YYYY-MM-DD HH:mm');
    return this.checkIfDateIsValid(store, time);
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
    let dayOpenStatusText;
    let diff;
    if (day.firstOpen) {
      dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h";
    }
    if (day.open24Hours) {
      dayOpenStatusText = '24 Horas'
      return {text:dayOpenStatusText, status:true};
    } else if (day.secondShift) {
      storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
      if ((this.checkIfIneedToAddOneDay(nowFormat,day.secondOpen, day.secondCloses)) && now > storeOpen) {
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h y de " + day.secondOpen + "h a " + day.secondCloses + "h";
      if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
        return {text:dayOpenStatusText, status:true};
      }
    }
    storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm');
    storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat + " " + '00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    diff = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm').diff(storeCloses, 'hours');
    if (this.checkIfIneedToAddOneDay(nowFormat,day.firstOpen, day.firstCloses) && now > storeOpen) {
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
    if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
      return {text:dayOpenStatusText, status:true};
    } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
      return {text:dayOpenStatusText, status:false};
    }
    return {text:dayOpenStatusText, status:false};
  }

  checkIfDateIsValid(store, date) {
    let i = date.day();
    if(!store.availability){
      return {text:'Cerrado hoy', status:false};
    }
    if (!store.daysSchedule || !store.daysSchedule[i - 1]) {
      return {text:'Sin horarios', status:false};
    }
    return this.checkIfDateIsWithinStoreTime(store.daysSchedule[i - 1], date);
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

  checkIfIneedToAddOneDay(now, firstDate, secondDate){
    let diff = moment(now + " " + secondDate, 'YYYY-MM-DD HH:mm').add(1, 'day').diff( moment(now + " " + firstDate, 'YYYY-MM-DD HH:mm'), 'hours');
    return secondDate < firstDate || diff > 24
   }

}
