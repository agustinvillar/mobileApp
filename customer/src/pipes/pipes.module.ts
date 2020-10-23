import { NgModule } from '@angular/core';
import { DatePipe } from './date/date';
import { TrimStringPipe } from './string/trimString';
import { TableNumberPipe } from './table/tableNumber';
@NgModule({
	declarations: [DatePipe, TrimStringPipe, TableNumberPipe],
	imports: [],
	exports: [DatePipe, TrimStringPipe, TableNumberPipe]
})
export class PipesModule {}
