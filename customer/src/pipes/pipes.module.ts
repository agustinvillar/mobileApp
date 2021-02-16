import { NgModule } from '@angular/core';
import { DatePipe } from './date/date';
import { RoundNumberPipe } from './number/roundNumber';
import { TrimStringPipe } from './string/trimString';
import { TableNumberPipe } from './table/tableNumber';
@NgModule({
	declarations: [DatePipe, TrimStringPipe, TableNumberPipe, RoundNumberPipe],
	imports: [],
	exports: [DatePipe, TrimStringPipe, TableNumberPipe, RoundNumberPipe]
})
export class PipesModule {}
