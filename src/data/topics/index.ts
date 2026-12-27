import type { StudyTopic } from '../../types/study';
import {
  programlamaAlgoritmaVizeTopic,
  programlamaAlgoritmaFinalTopic,
} from './programlamaAlgoritma';
import { bilgisayarAglariTopic } from './bilgisayarAglari';
import { veritabaniYonetimTopic } from './veritabaniYonetim';
import { bilgisayarDonanimTopic } from './bilgisayarDonanim';
import { kariyerPlanlamaTopic } from './kariyerPlanlama';

export const BUILT_IN_TOPICS: StudyTopic[] = [
  programlamaAlgoritmaVizeTopic,
  programlamaAlgoritmaFinalTopic,
  bilgisayarAglariTopic,
  veritabaniYonetimTopic,
  bilgisayarDonanimTopic,
  kariyerPlanlamaTopic,
];
