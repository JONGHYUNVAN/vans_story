// 한국어 파일들 import
import koCommon from '@/messages/ko/common.json';
import koAuth from '@/messages/ko/auth.json';
import koPost from '@/messages/ko/post.json';
import koError from '@/messages/ko/error.json';
import koAbout from '@/messages/ko/about.json';
import koCodeGraph from '@/messages/ko/codeGraph.json';
import koAlgorithm from '@/messages/ko/tech/algorithm.json';
import koDatabase from '@/messages/ko/tech/database.json';
import koFrameworks from '@/messages/ko/tech/frameworks.json';
import koDatabases from '@/messages/ko/tech/databases.json';
import koDocker from '@/messages/ko/tech/docker.json';
import koJWT from '@/messages/ko/tech/jwt.json';

// 영어 파일들 import
import enCommon from '@/messages/en/common.json';
import enAuth from '@/messages/en/auth.json';
import enPost from '@/messages/en/post.json';
import enError from '@/messages/en/error.json';
import enAbout from '@/messages/en/about.json';
import enCodeGraph from '@/messages/en/codeGraph.json';
import enAlgorithm from '@/messages/en/tech/algorithm.json';
import enDatabase from '@/messages/en/tech/database.json';
import enFrameworks from '@/messages/en/tech/frameworks.json';
import enDatabases from '@/messages/en/tech/databases.json';
import enDocker from '@/messages/en/tech/docker.json';
import enJWT from '@/messages/en/tech/jwt.json';

// 번역 객체들을 하나로 병합
const mergeTranslations = (...translations: any[]) => {
  return translations.reduce((merged, translation) => {
    return { ...merged, ...translation };
  }, {});
};

// 지원하는 언어의 번역을 객체로 정의
/** 언어별 병합 메시지. 훅 밖(상수 모듈)에서도 쓸 수 있도록 export */
export const translations = {
  ko: mergeTranslations(
    koCommon,
    koAuth,
    koPost,
    koError,
    koAbout,
    koCodeGraph,
    koAlgorithm,
    koDatabase,
    koFrameworks,
    koDatabases,
    koDocker,
    koJWT,
  ),
  en: mergeTranslations(
    enCommon,
    enAuth,
    enPost,
    enError,
    enAbout,
    enCodeGraph,
    enAlgorithm,
    enDatabase,
    enFrameworks,
    enDatabases,
    enDocker,
    enJWT,
  ),
};
