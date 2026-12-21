import './styles/main.css';
import { game } from './core/game';
import { Router } from './ui/router';
import { initToasts } from './ui/components/common';
import { menuScreen } from './ui/screens/menu';
import { heroesScreen } from './ui/screens/heroes';
import { heroScreen, evolveScreen } from './ui/screens/hero';
import { teamScreen } from './ui/screens/team';
import { summonScreen } from './ui/screens/summon';
import { campaignScreen } from './ui/screens/campaign';
import { battleScreen } from './ui/screens/battle';
import { titleScreen } from './ui/screens/title';
import { starterScreen } from './ui/screens/starter';

const problems = game.db.validate();
if (problems.length) console.error('[content] data problems:\n' + problems.join('\n'));

const root = document.getElementById('app')!;
initToasts();
new Router(root, 'title')
  .register('title', titleScreen)
  .register('starter', starterScreen)
  .register('menu', menuScreen)
  .register('heroes', heroesScreen)
  .register('hero', heroScreen)
  .register('evolve', evolveScreen)
  .register('team', teamScreen)
  .register('summon', summonScreen)
  .register('campaign', campaignScreen)
  .register('battle', battleScreen)
  .render();
