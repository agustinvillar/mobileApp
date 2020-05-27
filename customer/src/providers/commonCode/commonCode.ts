import { Injectable } from '@angular/core';
import moment from 'moment';
import { Store } from '../../models/store';
import { DaySchedule } from '../../models/daySchedule';
import { INTERVAL_MINUTES, ZERO_HOURS, TWENTY_FOUR } from './../../providers/constants';

@Injectable()
export class CommonCodeProvider {
  hoursInAday = 24;
  takeAwayTimes: any;
  sundayArrayPosition = 0
  saturdayArrayPosition = 6;
  zeroMoment = this.buildDateFromMoment(moment(), ZERO_HOURS);
  midnightMoment = this.buildDateFromMoment(moment(), TWENTY_FOUR);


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
    this.takeAwayTimes = { close: "" };
    if (day.firstOpen) {
      dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h";
    }
    if (day.open24Hours) {
      dayOpenStatusText = '24 Horas'
      this.takeAwayTimes = { close: "24:00" };
      return { text: dayOpenStatusText, status: true };
    } else if (day.secondShift) {
      storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
      if ((this.checkIfIneedToAddOneDay(nowFormat, day.secondOpen, day.secondCloses)) && now > storeOpen) {
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h y de " + day.secondOpen + "h a " + day.secondCloses + "h";
      this.takeAwayTimes = { close: day.firstCloses, sOpen: day.secondOpen, sClose: day.secondCloses };
      if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
        this.takeAwayTimes = { close: day.secondCloses };
        return { text: dayOpenStatusText, status: true };
      }
    } else {
      this.takeAwayTimes = { close: day.firstCloses };
    }
    storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm');
    storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat + " " + '00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    if (this.checkIfIneedToAddOneDay(nowFormat, day.firstOpen, day.firstCloses) && now > storeOpen) {
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
    if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
      return { text: dayOpenStatusText, status: true };
    } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
      return { text: dayOpenStatusText, status: false };
    }
    return { text: dayOpenStatusText, status: false };
  }

  checkTaTime(time, store: Store, orderHour) {
    let todayFormatted = moment(time).format('YYYY-MM-DD');
    let todayNum = moment().day();
    let day = store.daysSchedule[todayNum];

    let takeAwayHour = moment(todayFormatted + " " + orderHour, "YYYY-MM-DD HH:mm");
    let result = this.checkIfDateIsWithinStoreTime(day, time);

    let storeCloseWithCloseMargin = this.substractIfMargin(todayFormatted, this.takeAwayTimes.close, store.takeAwayBeforeClose);
    let nowPlusLimit = store.takeAwayMargin ? moment(time).add(store.takeAwayMargin, 'minutes') : moment().add(30, 'minutes');

    let message = "El horario debe estar entre las " + nowPlusLimit.format('HH:mm') + " y las " + storeCloseWithCloseMargin.format('HH:mm');
    if (this.takeAwayTimes.sOpen) {
      let secondCWithMargin = this.substractIfMargin(todayFormatted, this.takeAwayTimes.sClose, store.takeAwayBeforeClose);
      if (storeCloseWithCloseMargin < nowPlusLimit) {
        nowPlusLimit = store.takeAwayMargin ? moment(todayFormatted + " " + this.takeAwayTimes.sOpen).add(store.takeAwayMargin, 'minutes') : moment().add(30, 'minutes');
        this.substractIfMargin(todayFormatted, this.takeAwayTimes.sClose, store.takeAwayBeforeClose);
        storeCloseWithCloseMargin = secondCWithMargin;
        message = "El horario debe estar entre las " + nowPlusLimit.format('HH:mm') + " y las " + storeCloseWithCloseMargin.format('HH:mm');
      } else {
        let secondOplusLimit = store.takeAwayMargin ? moment(todayFormatted + " " + this.takeAwayTimes.sOpen).add(store.takeAwayMargin, 'minutes') : moment().add(30, 'minutes');
        message += " o entre las " + secondOplusLimit.format('HH:mm') + " y las " + secondCWithMargin.format('HH:mm');
      }
    } else if (storeCloseWithCloseMargin < nowPlusLimit) {
      return { result: false, message: "El restaurante no permite realizar take away a esta hora." };
    }
    let show = moment(storeCloseWithCloseMargin.format('YYYY-MM-DD HH:mm'));
    let show2 = moment(nowPlusLimit.format('YYYY-MM-DD HH:mm'));
    return { result: moment(storeCloseWithCloseMargin.format('YYYY-MM-DD HH:mm')) >= takeAwayHour && takeAwayHour >= moment(nowPlusLimit.format('YYYY-MM-DD HH:mm')), message: message };
  }


  substractIfMargin(today, date, margin) {
    return margin ? moment(today + " " + (moment(today + " " + date, "YYYY-MM-DD HH:mm").subtract(margin, 'minutes')).format('HH:mm'), "YYYY-MM-DD HH:mm") : moment(today + " " + date, "YYYY-MM-DD HH:mm");
  }

  checkIfDateIsValid(store, date) {
    let i = date.day();
    if (!store.availability) {
      return { text: 'Cerrado hoy', status: false };
    }
    if (!store.daysSchedule || !store.daysSchedule[i]) {
      return { text: 'Sin horarios', status: false };
    }
    return this.checkIfDateIsWithinStoreTime(store.daysSchedule[i], date);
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
  concatIntervalArray(array1, array2, amountOfIntervals, today) {
    let i = 0;
    while (i < array2.length && i <= amountOfIntervals &&
      (i == 0 || (moment(today + " " + array2[i].hour, 'YYYY-MM-DD HH:mm').diff(moment(today + " " + array2[i - 1].hour, 'YYYY-MM-DD HH:mm'), 'minutes')) == INTERVAL_MINUTES)) {
      array1.push(array2[i]);
      i++;
    }
    return array1;
  }

  cloneArray(array1){
    let array2 = [];
    array1.forEach( i =>{
      array2.push(i);
    })
    return array2;
  }

  getTomorrow(num) {
    if (num == this.saturdayArrayPosition) {
      return this.sundayArrayPosition;
    }
    return num + 1;
  }

  getYesterday(num) {
    if (num == this.sundayArrayPosition) {
      return this.saturdayArrayPosition;
    }
    return num - 1;
  }

  checkIfIneedToAddOneDay(now, firstDate, secondDate) {
    return secondDate < firstDate || moment(now + " " + firstDate, 'YYYY-MM-DD HH:mm').add(1, 'day').diff(moment(now + " " + secondDate, 'YYYY-MM-DD HH:mm'), 'hours') > this.hoursInAday;
  }

  setInterval(callback, delay) {
    var dateNow = Date.now,
      requestAnimation = window.requestAnimationFrame,
      start = dateNow(),
      stop,
      intervalFunc = function() {
        dateNow() - start < delay || (start += delay, callback());
        stop || requestAnimation(intervalFunc)
      }
    requestAnimation(intervalFunc);
    return {
      clear: function() { stop = 1 }
    }
  }

  //Moment management

  //moment builders

  buildDate(yearMonthDay, hour) {
    return moment(yearMonthDay + " " + hour, 'YYYY-MM-DD HH:mm');
  }

  buildDateFromMoment(yearMonthDay, hour) {
    return moment(yearMonthDay.format('YYYY-MM-DD') + " " + hour, 'YYYY-MM-DD HH:mm');
  }

  buildDateFormatted(yearMonthDay, hour) {
    return moment(yearMonthDay + " " + hour, 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
  }

  buildDateFormattedFromMoment(yearMonthDay, hour) {
    return moment(yearMonthDay.format('YYYY-MM-DD') + " " + hour, 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
  }

  //moment formatters 

  formatDateYYYYMMDD(date) {
    return moment(date).format('YYYY-MM-DD HH:mm');
  }

  formatDateYYYYMMDDHHmm(date) {
    return moment(date).format('YYYY-MM-DD HH:mm');
  }

  formatDateHmm(date) {
    return moment(date).format('HH:mm');
  }

  addDayIfNeccesary(date1, date2) {
    if (date2 < date1) {
      return date2.add(1, 'days');
    }
    return date2;
  }

  buildTimeText(open, closes, secondOpen, secondCloses) {
    let text = '24 Horas';
    if (open != this.zeroMoment && closes != this.midnightMoment) {
      this.formatDateHmm(open) + "h a "

      if (closes.day() != open.day()) {
        text += this.formatDateHmm(closes) + "del " + closes.date();
      } else {
        text += this.formatDateHmm(closes);
      }
      if (secondOpen) {
        text += " y de " + this.formatDateHmm(secondOpen) + "h a "
        if (secondCloses.day() != secondOpen.day()) {
          text += this.formatDateHmm(secondCloses) + "del " + secondCloses.date();
        } else {
          text += this.formatDateHmm(secondCloses);
        }
      }
    }
    return text;
  }

  checkShift(store, now) {
    let daySchedule = store.daysSchedule[now.day()];
    let open = this.buildDateFromMoment(now, daySchedule.open);
    let closes = this.addDayIfNeccesary(open, this.buildDateFromMoment(now, daySchedule.closes));
    let secondOpen;
    let secondCloses;
    if (daySchedule.open) {
      if (daySchedule.open24Hours) {
        return { open: this.zeroMoment, closes: this.midnightMoment, secondOpen: null, secondCloses: null, currentOpen: moment().subtract(12, 'hours'), currentCloses: moment().add(12, 'hours') }
      } 
      open = this.buildDateFromMoment(now, daySchedule.firstOpen);
      closes = this.buildDateFromMoment(now, daySchedule.firstCloses);
      if (daySchedule.secondShift) {
        secondOpen = this.buildDateFromMoment(now, daySchedule.secondOpen);
        secondCloses = this.addDayIfNeccesary(secondOpen, this.buildDateFromMoment(now, daySchedule.secondCloses));
        if (now < secondCloses && secondOpen < now) {
          return { open: open, closes: closes, secondOpen: secondOpen, secondCloses: secondCloses, currentOpen: secondOpen, currentCloses: secondCloses }
        }
        if (now < closes && now > open) {
          return { open: open, closes: closes, secondOpen: secondOpen, secondCloses: secondCloses, currentOpen: open, currentCloses: closes }
        } else {
          return { open: open, closes: closes, secondOpen: secondOpen, secondCloses: secondCloses, currentOpen: null, currentCloses: null }
        }
      }
      if (now < closes && open > now) {
        return { open: open, closes: closes, secondOpen: null, secondCloses: null, currentOpen: open, currentCloses: closes }
      } else {
        return { open: open, closes: closes, secondOpen: null, secondCloses: null, currentOpen: null, currentCloses: null }
      }
    } else {
      return { open: null, closes: null, secondOpen: null, secondCloses: null, currentOpen: null, currentCloses: null }
    }
  }

}
