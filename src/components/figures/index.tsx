import type { FigureId } from '../../data/lessons';
import { Cruce, Kit } from './Kit';
import { Agarre, Angulo, Golpe } from './Manos';
import { PedalBombo, PedalCharles } from './Pedales';
import { Postura } from './Postura';

const FIGURES: Record<FigureId, () => React.JSX.Element> = {
  postura: Postura,
  kit: Kit,
  agarre: Agarre,
  angulo: Angulo,
  golpe: Golpe,
  cruce: Cruce,
  bombo: PedalBombo,
  charles: PedalCharles,
};

export function LessonFigure({ id }: { id: FigureId }) {
  const F = FIGURES[id];
  return <F />;
}
