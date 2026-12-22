import { ASTER } from './aster.js';
import { GSTER } from './gster.js';
import { MDSTUDIO } from './mdstudio.js';
import { BRIDGEAI } from './bridgeai.js';
import { TALK } from './talk.js';
import { ARCADE } from './arcade.js';
import { DRINK } from './drink.js';
import { SECMUSOU } from './secmusou.js';

/** 소개 페이지 목록. 제품 소개를 더할 때 글 파일을 만들고 여기에 한 줄 넣는다. */
export const PAGES = [SECMUSOU, ASTER, MDSTUDIO, BRIDGEAI, GSTER, TALK, ARCADE, DRINK];

export const findPage = (id) => PAGES.find((page) => page.id === id) ?? null;
