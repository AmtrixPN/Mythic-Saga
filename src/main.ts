import '@fontsource/cinzel/latin-700.css';
import '@fontsource/cinzel/latin-900.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';
import './styles/main.css';
import './styles/motion.css';
import './styles/summon.css';
import './styles/kit.css';
import './styles/battle.css';
import './styles/storage.css';
import './styles/roam.css';
import './styles/royal.css';
import { initStage } from './ui/stage';
import { game } from './core/game';
import { Router } from './ui/router';
import { initToasts } from './ui/components/common';
import { menuScreen } from './ui/screens/menu';
import { heroesScreen } from './ui/screens/heroes';
import { heroScreen, evolveScreen } from './ui/screens/hero';
import { feedScreen } from './ui/screens/feed';
import { teamScreen } from './ui/screens/team';
import { summonScreen } from './ui/screens/summon';
import { campaignScreen } from './ui/screens/campaign';
import { battleScreen } from './ui/screens/battle';
import { titleScreen } from './ui/screens/title';
import { starterScreen } from './ui/screens/starter';
import { introScreen } from './ui/screens/intro';
import { storyScreen } from './ui/screens/story';
import { worldScreen } from './ui/screens/world';
import { roamScreen } from './ui/screens/roam';
import { villageScreen } from './ui/screens/village';
import { expeditionsScreen } from './ui/screens/expeditions';
import { forgeScreen } from './ui/screens/forge';
import { applyKit } from './ui/kit-art';
import { loadDisplayFont, initNativeShell, initTapEffects, showLoadingScreen } from './ui/boot';

const problems = game.db.validate();
if (problems.length) console.error('[content] data problems:\n' + problems.join('\n'));

initStage();
const root = document.getElementById('app')!;
initToasts();
applyKit();
loadDisplayFont();
initTapEffects();
const loading = showLoadingScreen();
const router = new Router(root, 'title')
  .register('title', titleScreen)
  .register('intro', introScreen)
  .register('starter', starterScreen)
  .register('menu', menuScreen)
  .register('heroes', heroesScreen)
  .register('hero', heroScreen)
  .register('evolve', evolveScreen)
  .register('feed', feedScreen)
  .register('team', teamScreen)
  .register('summon', summonScreen)
  .register('campaign', campaignScreen)
  .register('world', worldScreen)
  .register('story', storyScreen)
  .register('battle', battleScreen)
  .register('roam', roamScreen)
  .register('village', villageScreen)
  .register('expeditions', expeditionsScreen)
  .register('forge', forgeScreen);
// The title screen draws behind the loading screen, so it is ready the moment the loader fades.
router.render();
void loading;
void initNativeShell(() => (history.length > 1 ? history.back() : router.navigate('menu')));
