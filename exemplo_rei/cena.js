export default async function (C) {
  const { plano, ator, olha, V } = C;
  await C.cenario('vila_feudal');
  const Y = 0.3;
  const REI = { base: 'Pai', semEnfeites: true, escala: 1.25, pele: '#ece4de', olhos6: true, chifres: true, semLuva: true, semEstampa: true,
    camisa: '#4a1f7a', calca: '#3a175f', mangaLonga: true, sapato: '#1a1418', faixa: '#f2efe8',
    haori: { cor: '#5a2794', cor2: '#120a18', padrao: 'trincas' }, espada: { onde: 'cintura', cor: '#3a0a1a', cabo: '#2a0a3a' },
    trocaCabelo: '319354652', corCabelo: '#0e0b12' };
  const rei = () => ator('ReiDemonio', olha(0, 6, 0, 60, Y), 'empe', 'bravo', null, false, REI);
  plano(0, () => { C.luz('noite'); const r = rei(); return C.enquadra(r, 'corpo', { ang: 10 }); });
  plano(0.5, () => { C.luz('fogo'); const r = rei(); return C.enquadra(r, 'quase', { ang: 0 }); });
  plano(1.0, () => { C.luz('noite'); const r = rei(); return C.enquadra(r, 'medio', { ang: 50 }); });
  plano(1.5, () => { C.luz('fogo'); const r = rei();
    const b = ator('Buduguinha', olha(0, 14, 0, 0, Y), 'empe', 'susto', null, false, { camisa: '#1b1b24', calca: '#1b1b24', mangaLonga: true, faixa: '#ecebe4', haori: { cor: '#15171a', cor2: '#2f9e5b', padrao: 'ondas' }, espada: 'cintura', semLuva: true });
    return [V(6, 4.5, 22), V(0, 4.5, 8), 50]; }, { livre: true });
}
