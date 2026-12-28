// prova do edit com o funk: pasta própria para gravar e ouvir antes das vozes
import { comum } from '/vizinhos/mindinho/comum.js';
import { edit } from '/vizinhos/mindinho/edit.js';
import { turmaEdit } from '/vizinhos/mindinho/mundo_edit.js';
export default async function (C) { const X = await comum(C); edit(X, 0, turmaEdit(X)); }
