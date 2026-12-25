import { createCompendiumRoutes } from '../smt1/compendium-routing.module';
import { CompendiumConfig } from '../smt1/models';

import COMP_CONFIG_JSON from './data/comp-config.json';
import DEMON_DATA_JSON from './data/demon-data.json';
import SKILL_DATA_JSON from './data/skill-data.json';
import FUSION_CHART_JSON from './data/fusion-chart.json';
import TRIPLE_CHART_JSON from './data/triple-chart.json';
import ELEMENT_CHART_JSON from './data/element-chart.json';
import SPECIAL_RECIPES_JSON from './data/special-recipes.json';

function createCompConfig(): CompendiumConfig {
  const resistElems = COMP_CONFIG_JSON['resistElems'];
  const skillElems = resistElems.concat(COMP_CONFIG_JSON['skillElems']);

  const races = [];
  const raceAligns = {};
  const species = {};
  const speciesLookup = {};
  const specialRecipes = {};

  for (const rs of COMP_CONFIG_JSON['species']) {
    const spec = rs[0];
    species[spec] = [];

    for (const pair of rs.slice(1)) {
      const [race, align] = pair.split('|');
      races.push(race);
      raceAligns[race] = align;
      species[spec].push(race);
      speciesLookup[race] = spec;
    }
  }

  for (const [name, demon] of Object.entries(DEMON_DATA_JSON)) {
    demon['resists'] = demon['resists'].slice(2);
  }

  const COST_HP = 2 << 10;
  const COST_MP = 3 << 10;

  for (const entry of Object.values(SKILL_DATA_JSON)) {
    const cost = entry['cost'];
    const costType = cost > 1000 ? COST_MP - 1000 : COST_HP;
    entry['cost'] = cost ? cost + costType: 0;
  }

  for (const [name, recipe] of Object.entries(SPECIAL_RECIPES_JSON)) {
    const recipeType = recipe.length === 2 ? 'pairs' : 'trios';
    specialRecipes[name] = { fusion: 'special' };
    specialRecipes[name][recipeType] = [recipe.join(' x ')];
  }

  return {
    appTitle: 'Shin Megami Tensei IMAGINE',
    appCssClasses: ['smtnes', 'smtim'],
    races,
    resistElems,
    skillElems,
    baseStats: COMP_CONFIG_JSON['baseStats'],
    baseAtks: COMP_CONFIG_JSON['baseAtks'],

    speciesLookup,
    species,
    resistCodes: COMP_CONFIG_JSON['resistCodes'],
    raceOrder: races.reduce((acc, x, i) => { acc[x] = i; return acc }, {}),
    elemOrder: skillElems.reduce((acc, x, i) => { acc[x] = i; return acc }, {}),
    useSpeciesFusion: true,
    specialRecipes,
    inheritTypes: [],
    inheritSkills: [],
    getInheritSkills: () => [],

    normalLvlModifier: -0.5,
    tripleLvlModifier: -0.75,
    demonData: DEMON_DATA_JSON,
    skillData: SKILL_DATA_JSON,
    alignData: { races: raceAligns },
    demonUnlocks: [],
    normalTable: FUSION_CHART_JSON,
    tripleTable: TRIPLE_CHART_JSON,
    elementTable: ELEMENT_CHART_JSON,
    mitamaTable: ELEMENT_CHART_JSON['pairs'],

    settingsKey: 'smt1-fusion-tool-settings',
    settingsVersion: 2612251200,
  };
}

export const CompendiumRoutes = createCompendiumRoutes(createCompConfig());
