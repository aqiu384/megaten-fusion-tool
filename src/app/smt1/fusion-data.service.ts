import { Injectable, InjectionToken, Inject, Signal, signal } from '@angular/core';

import { Compendium } from './models/compendium';
import { FusionChart } from './models/fusion-chart';
import { SpeciesFusionChart } from './models/species-fusion-chart';
import { CompendiumConfig } from './models';

import { ConfigurableFusionDataService } from '../compendium/bases/configurable-fusion-data.service';
import { FusionTrioService as IFusionTrioService, SquareChart } from '../compendium/models';
import { NormalFusionCalculator } from '../compendium/models/normal-fusion-calculator';
import { TripleFusionCalculator } from '../compendium/models/triple-fusion-calculator';
import {
  SMT_NORMAL_FUSION_CALCULATOR,
  SMT_NES_NORMAL_FUSION_CALCULATOR,
  SMT_NORMAL_FISSION_CALCULATOR,
  SMT_NES_NORMAL_FISSION_CALCULATOR
} from '../compendium/constants';

import { splitMajinByRank, fuseMajinByRank } from '../compendium/fusions/mjn-rank-fusions';
import { splitWithDiffRace, splitWithSpecies, splitWithElement } from '../compendium/fusions/smt-nonelem-fissions';
import { splitWithDarkRace } from '../compendium/fusions/snes-dark-fusions';
import { splitElement } from '../compendium/fusions/smt-element-fissions';
import {
  splitNormal as splitEntityNormal,
  splitTriple as splitEntityTriple
} from '../compendium/fusions/dssh-entity-fissions';

import { splitWithDiffRace as splitTripleDR, splitWithElementPair } from '../compendium/fusions/per-triple-fissions';
import { splitWithDiffRace as splitElementDR, splitWithSameRace } from '../compendium/fusions/tri-element-fissions';
import { fuseInElementPair } from '../compendium/fusions/tri-element-fusions';
import {
  fuseT1WithDiffRace,
  fuseN1WithDiffRace,
  fuseWithSameRace,
  fuseWithElementPair
} from '../compendium/fusions/per-triple-fusions';

import { FusionSettings } from '../compendium/models/fusion-settings';

export const COMPENDIUM_CONFIG = new InjectionToken<CompendiumConfig>('compendium.config');

@Injectable()
export class FusionDataService extends ConfigurableFusionDataService<Compendium, FusionChart> implements IFusionTrioService {
  fusionCalculator = SMT_NORMAL_FUSION_CALCULATOR;
  fissionCalculator = SMT_NORMAL_FISSION_CALCULATOR;
  triFusionCalculator = new TripleFusionCalculator([fuseN1WithDiffRace, fuseT1WithDiffRace], []);
  triFissionCalculator = new TripleFusionCalculator([splitTripleDR], []);
  compConfig: CompendiumConfig;
  appName: string;
  lang = 'en';

  squareChart$: Signal<SquareChart>;

  constructor(@Inject(COMPENDIUM_CONFIG) compConfig: CompendiumConfig) {
    const fusionSettings = new FusionSettings(compConfig.demonUnlocks, []);

    super(
      new Compendium(compConfig, fusionSettings.demonToggles),
      new FusionChart(compConfig),
      fusionSettings,
      compConfig.settingsKey,
      compConfig.settingsVersion
    );

    this.compConfig = compConfig;
    this.appName = compConfig.appTitle + ' Fusion Calculator';

    const normalChart = new FusionChart(compConfig);
    let doubleChart, tripleChart;

    if (compConfig.useSpeciesFusion) {
      doubleChart = new SpeciesFusionChart(compConfig);
      tripleChart = doubleChart;
    } else {
      doubleChart = normalChart;
      tripleChart = new FusionChart(compConfig, true);
    }

    this.squareChart$ = signal({ 
      normalChart: doubleChart,
      tripleChart,
      raceOrder: compConfig.raceOrder
    }).asReadonly();

    if (compConfig.darknessRecipes) {
      this.fusionCalculator = SMT_NES_NORMAL_FUSION_CALCULATOR;
      this.fissionCalculator = SMT_NES_NORMAL_FISSION_CALCULATOR;
    }

    if (compConfig.tripleElementTable) {
      this.triFissionCalculator = new TripleFusionCalculator([splitTripleDR, splitWithElementPair], []);
    }

    if (compConfig.appCssClasses.includes('dssh')) {
      this.fissionCalculator = new NormalFusionCalculator(
        [ splitWithDiffRace, splitWithElement, splitEntityNormal ],
        [ splitElement ]
      );
      this.triFusionCalculator = new TripleFusionCalculator(
        [ fuseN1WithDiffRace, fuseT1WithDiffRace, fuseWithSameRace, fuseWithElementPair ],
        [ fuseInElementPair ]
      );
      this.triFissionCalculator = new TripleFusionCalculator(
        [ splitTripleDR, splitWithElementPair, splitEntityTriple ],
        [ splitElementDR, splitWithSameRace ]
      );
    }

    if (compConfig.appCssClasses.includes('smt1') || compConfig.appCssClasses.includes('smt2')) {
      this.fissionCalculator = new NormalFusionCalculator(
        [ splitWithDiffRace, splitWithSpecies, splitWithDarkRace, splitWithElement ],
        [ splitElement ]
      );
    }

    if (compConfig.appCssClasses.includes('mjn1')) {
      this.fissionCalculator = new NormalFusionCalculator([ splitMajinByRank ], [ ]);
      this.fusionCalculator= new NormalFusionCalculator([ fuseMajinByRank ], [ ]);
    }
  }
}
