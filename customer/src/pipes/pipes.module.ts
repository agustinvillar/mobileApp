import { NgModule } from '@angular/core';
import { DatePipe } from './date/date';
import { TrimStringPipe } from './string/trimString';
@NgModule({
	declarations: [DatePipe, TrimStringPipe],
	imports: [],
	exports: [DatePipe, TrimStringPipe]
})
export class PipesModule { }
