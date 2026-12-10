export default async function (C) {
  const { plano, ator, olha, V, fx } = C;
  await C.cenario('vila_feudal');
  const Y = 0.3;
  const LENDA = { base: 'Pai', semEnfeites: true, escala: 1.1, semLuva: true, semEstampa: true,
    camisa: '#c99a5e', calca: '#141418', mangaLonga: true, sapato: '#f2efe8', faixa: '#f4f2ec', hakama: '#141418',
    haori: { cor: '#a4232e', forro: '#e8d9c4', comprido: true }, espada: { onde: 'cintura', cor: '#2a2c34', cabo: '#1a1a20' },
    trocaCabelo: '319354652', pontasCabelo: ['#120d10', '#a01e1e', 'baixo'] };
  const lenda = () => ator('Lenda', olha(0, 6, 0, 60, Y), 'empe', 'orgulhoso', null, false, LENDA);
  plano(0, () => { C.luz('ouro'); const l = lenda(); return C.enquadra(l, 'corpo', { ang: 15 }); });
  plano(0.5, () => { C.luz('ouro'); const l = lenda(); return C.enquadra(l, 'quase', { ang: 25 }); });
  plano(1.0, () => { C.luz('ouro'); const l = lenda(); return C.enquadra(l, 'medio', { ang: 140 }); });
  plano(1.5, () => { C.luz('fogo'); const l = lenda(); return C.enquadra(l, 'corpo', { ang: -30 }); });
}
