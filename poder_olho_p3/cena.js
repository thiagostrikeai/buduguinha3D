// O Poder Que Eu Não Sabia, parte 3 (69,4 a 178,7 s)
import { criaComum } from './comum.js';
import atoA from './ato_a.js';
import atoB from './ato_b.js';
import atoC from './ato_c.js';
export default async function (C) { const K = await criaComum(C); atoA(C, K); atoB(C, K); atoC(C, K); }
