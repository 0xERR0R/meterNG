import {KeyValuePipe} from '@angular/common';
import {ChangeDetectionStrategy, Component, OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {IonContent, IonHeader, IonLabel, IonSegment, IonSegmentButton, IonToolbar, ViewDidEnter} from '@ionic/angular';
import {ChartData, ChartOptions} from 'chart.js';
import {BaseChartDirective, provideCharts, withDefaultRegisterables} from 'ng2-charts';
import {YearsFilterComponent} from '../../components/years-filter/years-filter.component';
import {ChartService} from '../../services/chart.service';
import 'chartjs-adapter-moment';
import {Meter} from "../../models/meter";
import {MeterService} from "../../services/meter.service";
import {ChartType} from "../../models/chartType";
import {GuiService} from "../../services/gui.service";

@Component({
  imports: [BaseChartDirective, FormsModule, IonContent, IonHeader, IonLabel, IonSegment,
    IonSegmentButton, IonToolbar, KeyValuePipe, YearsFilterComponent],
  providers: [provideCharts(withDefaultRegisterables())],
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-chart',
  templateUrl: './chart.page.html',
  styleUrls: ['./chart.page.scss'],
})
export class ChartPage implements OnInit, ViewDidEnter {


  meters: Map<string, Meter> = new Map<string, Meter>();

  public chartOptions: ChartOptions;
  public chartData: ChartData;
  selectedMeter: string;
  selectedChartType: ChartType = ChartType.total
  selectedYears: string[] = [];
  chartType: any;

  constructor(private chartService: ChartService, private meterService: MeterService, private gui: GuiService) {
  }

  getPossibleChartTypes(): Array<ChartType> {
    return Object.values(ChartType)
  }

  ngOnInit() {
    this.gui.wrapLoading(this.meterService.getMeters()).subscribe(res => {
      res.forEach(meter => this.meters.set(meter.name, meter))
      this.selectedMeter = res[0].name;
    });

  }

  ionViewDidEnter(): void {
    this.loadChartData()
  }

  loadChartData() {
    this.chartData = null;
    if (this.selectedMeter) {
      this.gui.wrapLoading(this.chartService.createChartData(this.meters.get(this.selectedMeter), this.selectedYears, this.selectedChartType)).subscribe(chartDefinition => {
        this.chartData = chartDefinition.chartData;
        this.chartType = chartDefinition.chartType;
        this.chartOptions = {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: chartDefinition.showLegend,
              position: "top"
            }
          },
          // TODO: pan/zoom
          scales: chartDefinition.scales
        };
      });
    }
  }

  onFilterChanged() {
    this.loadChartData();
  }

  onYearsChanged(y: string[]) {
    this.selectedYears = y;
    this.onFilterChanged();
  }
}
