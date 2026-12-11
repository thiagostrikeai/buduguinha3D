// Cena 2 (falas 8-15): a lenda do espadachim do sol, o Rei dos Demônios fugindo de chinelo, o túmulo e o pai dançando na neve.
export default async function (C) {
  const { plano, ator, olha, V, lerp, suave, sai, passa, mistura, q, fx } = C;
  const Y = 0.3, G0 = 0;   // piso da praça / grama
  const snap = ([p, a, f], u, k = 1.3) => [p, a, f * lerp(k, 1, passa(Math.min(1, u * 7)))];
  const onda = (T, f = 1) => 0.5 + 0.5 * Math.sin(T * f);
  const LENDA = { base: 'Pai', semEnfeites: true, escala: 1.1, semLuva: true, semEstampa: true,
    camisa: '#c99a5e', calca: '#141418', mangaLonga: true, sapato: '#f2efe8', faixa: '#f4f2ec', hakama: '#141418',
    haori: { cor: '#a4232e', forro: '#e8d9c4', comprido: true }, espada: { onde: 'mao', cor: '#2a2c34', brilho: '#ff8a20' },
    trocaCabelo: '319354652', pontasCabelo: ['#120d10', '#a01e1e', 'baixo'] };
  const REI = { base: 'Pai', semEnfeites: true, escala: 1.25, pele: '#ece4de', olhos6: true, chifres: true, semLuva: true, semEstampa: true,
    camisa: '#4a1f7a', calca: '#3a175f', mangaLonga: true, sapato: '#ff6fb0', faixa: '#f2efe8',          // sapato rosa = o chinelo da piada
    haori: { cor: '#5a2794', cor2: '#120a18', padrao: 'trincas' }, espada: { onde: 'cintura', cor: '#3a0a1a', cabo: '#2a0a3a' },
    trocaCabelo: '319354652', corCabelo: '#0e0b12' };
  const PAI = { base: 'Pai', semEnfeites: true, semLuva: true, semEstampa: true, camisa: '#2a221e', calca: '#2a221e', mangaLonga: true, sapato: '#1a1614',
    faixa: '#ecebe4', hakama: '#3a2c22', haori: { cor: '#7a2a1a', cor2: '#ffb030', padrao: 'chamas' }, espada: { onde: 'mao', cor: '#3a2a26', brilho: '#ff7a18' } };
  const VIZ = { semLuva: true };
  const SOL = [0, 58, -150], LENDA_P = [0, Y, -44];

  // ---------- 8. "Mas existe uma lenda..." ----------
  plano(q(8, 'Mas'), (u, T) => {                              // pôr do sol atrás do pagode, câmera subindo devagar
    C.luz('ouro'); fx.sol(SOL, { tam: 12 });
    return [V(0, lerp(4, 9, suave(u)), lerp(40, 30, suave(u))), V(0, 30, -80), 58];
  }, { livre: true });

  // ---------- 9. "Quatrocentos anos atrás, um espadachim respirou o sol." ----------
  plano(q(9, 'Quatrocentos'), (u, T) => {                     // a lenda de pé diante do sol, contraluz
    C.luz('ouro'); fx.sol(SOL, { tam: 12 });
    ator('Lenda', olha(LENDA_P[0], LENDA_P[2], 0, -300, LENDA_P[1]), 'empe', 'orgulhoso', null, false, LENDA);
    return snap([V(lerp(-1, 1, u), 0.8, -26), V(0, 22, -80), 58], u);
  }, { livre: true });
  plano(q(9, 'espadachim'), (u, T) => {                       // vira para a câmera, guarda
    C.luz('ouro'); fx.sol(SOL, { tam: 12 });
    const l = ator('Lenda', olha(LENDA_P[0], LENDA_P[2], 0, 60, LENDA_P[1]), 'guarda', 'orgulhoso', null, false, LENDA);
    return snap(C.enquadra(l, 'medio', { ang: 20 }), u);
  });
  plano(q(9, 'respirou'), (u, T) => {                         // respira o sol: ergue a espada e a lâmina acende em ouro
    C.luz('ouro'); fx.sol(SOL, { tam: 12, forca: 1 });
    const k = passa(Math.min(1, u * 1.5));
    const l = ator('Lenda', olha(LENDA_P[0], LENDA_P[2], 0, 60, LENDA_P[1]), mistura('guarda', 'ergue', k), 'gritando', null, false, LENDA);
    fx.fogo(l.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 0.5 + k * 0.8 }); fx.aura(l, T, { cor: '#ffc040', forca: 0.25 * k });
    return snap([V(4, 1.6, -30), V(0, 6, -44), 52], u);
  }, { livre: true });

  // ---------- 10. "A primeira respiração de todas." ----------
  plano(q(10, 'A'), (u, T) => {                               // O GOLPE DO SOL: lua dourada e céu de ouro
    const t0 = q(10, 'A'), dt = T - t0; C.luz('ouro'); C.tremor(t0 + 0.12, 0.35);
    const l = ator('Lenda', olha(LENDA_P[0], LENDA_P[2], 0, -300, LENDA_P[1]), mistura('ergue', 'corta', sai(Math.min(1, dt / 0.2))), 'gritando', null, false, LENDA);
    fx.corteFogo(l.ponto('RightHand').toArray(), 0, Math.min(1, dt / 1.2), { alcance: 90, cor: '#ffb020' });
    fx.ceuFogo([0, 20, -120], T, { alt: 110, larg: 30, cor: '#ffb020', forca: Math.min(1, dt * 1.5) });
    fx.sol(SOL, { tam: 14 });
    return [V(-6, 2.4, -20), V(0, 14, -70), 62];
  }, { livre: true });
  plano(q(10, 'de'), (u, T) => {                              // close orgulhoso, cabelo e luz dourada
    C.luz('ouro');
    const l = ator('Lenda', olha(LENDA_P[0], LENDA_P[2], 0, 60, LENDA_P[1]), 'corta', 'orgulhoso', null, false, LENDA);
    fx.aura(l, T, { cor: '#ffc040', forca: 0.2 });
    return snap(C.enquadra(l, 'quase', { ang: 25 }), u, 1.4);
  });

  // ---------- 11. "O Rei dos Demônios fugiu dele. De chinelo." ----------
  plano(q(11, 'O'), (u, T) => {                               // o Rei aparece, de baixo, ameaçador
    C.luz('noite');
    const r = ator('ReiDemonio', olha(0, 10, 0, 60, Y), 'empe', 'bravo', null, false, REI);
    return snap([V(1.5, 1.0, 19), V(0, 7.5, 10), 50], u);
  }, { livre: true });
  plano(q(11, 'fugiu'), (u, T) => {                           // ...e foge correndo, apavorado
    const t0 = q(11, 'fugiu'), dt = T - t0; C.luz('noite');
    const x = -dt * 18;
    ator('ReiDemonio', olha(x, 10, x - 20, 10, Y), mistura('corre', 'corre2', onda(T, 26)), 'medo', null, false, REI);
    return [V(6, 4, 24), V(x * 0.6, 4, 10), 56];
  }, { livre: true });
  plano(q(11, 'chinelo') - 0.13, (u, T) => {                              // ficou um chinelo rosa para trás, girando no chão
    C.luz('noite');
    fx.chinelo([0.5, Y + Math.max(0, 0.9 - u * 3) * Math.abs(Math.sin(u * 14)), 11], u * 9, { tam: 1.1, tomba: Math.max(0, 0.6 - u * 2) * Math.sin(u * 20) });
    ator('ReiDemonio', olha(-26 - u * 10, 10, -60, 10, Y), mistura('corre', 'corre2', onda(T, 26)), 'medo', null, false, REI);
    return snap([V(3, 1.2, 16), V(0, 0.6, 11), 40], u, 1.5);
  }, { livre: true });

  // ---------- 12. "E o cara levou o segredo pro túmulo." ----------
  const TUM = [62, G0, -104];
  plano(q(12, 'E'), (u, T) => {                               // a lenda se afasta no pôr do sol, de costas
    C.luz('ouro'); fx.sol(SOL, { tam: 12, forca: 0.8 });
    ator('Lenda', olha(LENDA_P[0], lerp(-44, -52, u), 0, -300, LENDA_P[1]), mistura('anda', 'anda2', onda(T, 7)), 'neutro', null, false, LENDA);
    return [V(0, 3, -26), V(0, 5, -60), 50];
  }, { livre: true });
  plano(q(12, 'segredo'), (u, T) => {                         // o túmulo com a espada fincada, pétalas caindo
    C.luz('tarde'); fx.tumulo(TUM, 0);
    return [V(lerp(58, 59.5, u), 3.2, lerp(-92, -95, suave(u))), V(62, 2.4, -104), 46];
  }, { livre: true });

  // ---------- 13. "Meu pai só sabia uma coisa: uma dança." ----------
  const NEVE = () => { fx.chaoNeve([0, Y, 6], { raio: 60 }); C.obj('Fogueira', [0, Y, 2], { esc: 1.2 }); fx.fogo([0, Y + 1.6, 2], C.T, { tam: 1.6 }); };
  plano(q(13, 'Meu'), (u, T) => {                             // o pai, à noite, na neve, ao lado da fogueira
    C.luz('noite'); NEVE(); fx.neve([0, 2, 8], T);
    const p = ator('Pai', olha(2.5, 6, 0, 60, Y), 'empe', 'feliz', null, false, PAI);
    return snap(C.enquadra(p, 'medio', { ang: 25 }), u);
  });
  plano(q(13, 'uma'), (u, T) => {                             // "uma coisa": ergue a espada, a lâmina acende
    C.luz('noite'); NEVE(); fx.neve([0, 2, 8], T);
    const p = ator('Pai', olha(2.5, 6, 0, 60, Y), mistura('empe', 'ergue', passa(Math.min(1, u * 2))), 'esperto', null, false, PAI);
    fx.fogo(p.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 0.8 });
    return snap(C.enquadra(p, 'quase', { ang: 15 }), u);
  });
  plano(q(13, 'danca') - 0.21, (u, T) => {                    // "uma dança": primeiro giro
    C.luz('noite'); NEVE(); fx.neve([0, 2, 8], T);
    const p = ator('Pai', olha(2.5, 6, 2.5 + Math.sin(T * 3) * 10, 6 + Math.cos(T * 3) * 10, Y), mistura('guarda', 'corta', onda(T, 6)), 'feliz', null, false, PAI);
    fx.fogo(p.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 1 });
    return snap(C.enquadra(p, 'corpo', { ang: 10 }), u);
  });

  // ---------- 14. "Todo inverno, ele dançava a noite inteira na neve..." ----------
  plano(q(14, 'Todo'), (u, T) => {                            // aberto: praça nevada, fogueira e o pai dançando
    C.luz('noite'); NEVE(); fx.neve([0, 4, 16], T, { raio: 26, n: 380 });
    const p = ator('Pai', olha(2.5, 6, 2.5 + Math.sin(T * 3) * 10, 6 + Math.cos(T * 3) * 10, Y), mistura('ergue', 'corta', onda(T, 6)), 'feliz', null, false, PAI);
    fx.fogo(p.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 1 });
    return [V(0, lerp(10, 8, u), 34), V(0, 3, 4), 50];
  }, { livre: true });
  plano(q(14, 'danca') - 0.05, (u, T) => {                    // "a noite inteira": a lua anda, arco em volta dele, rastro de fogo da espada
    C.luz('noite'); NEVE(); fx.neve([0, 2, 8], T);
    const p = ator('Pai', olha(2.5, 6, 2.5 + Math.sin(T * 4) * 10, 6 + Math.cos(T * 4) * 10, Y), mistura('guarda', 'ergue', onda(T, 8)), 'feliz', null, false, PAI);
    const m = p.ponto('RightHand');
    fx.aguaGira([2.5, 3.2, 6], T * 1.6, { raio: 2.6, cor: '#ff7a18', cor2: '#ffc040', gotas: '#ffd080', forca: 0.9 });   // fitas laranjas girando (fogo da dança)
    fx.fogo([m.x, m.y + 0.6, m.z], T, { tam: 1 });
    const a = lerp(-0.8, 0.8, u);
    return [V(2.5 + Math.sin(a) * 12, 4, 6 + Math.cos(a) * 12), V(2.5, 3.2, 6), 52];
  }, { livre: true });
  plano(q(14, 'na'), (u, T) => {                              // vista de cima: praça nevada, o pai pequeno dançando, a fogueira e a lua
    C.luz('noite'); NEVE(); fx.neve([2.5, 6, 6], T, { raio: 20, n: 320 });
    const p = ator('Pai', olha(2.5, 6, 2.5 + Math.sin(T * 4) * 10, 6 + Math.cos(T * 4) * 10, Y), mistura('guarda', 'corta', onda(T, 8)), 'feliz', null, false, PAI);
    fx.aguaGira([2.5, 3.2, 6], T * 1.6, { raio: 2.6, cor: '#ff7a18', cor2: '#ffc040', gotas: '#ffd080', forca: 0.9 });
    return [V(lerp(8, 4, u), lerp(26, 30, u), lerp(24, 20, u)), V(2.5, 1, 6), 46];
  }, { livre: true });

  // ---------- 15. "e gritava: Hinokami Kagura! Os vizinhos odiavam." ----------
  plano(q(15, 'e'), (u, T) => {                               // inspira fundo, ergue a espada
    C.luz('noite'); NEVE(); fx.neve([0, 2, 8], T);
    const p = ator('Pai', olha(2.5, 6, 2.5, 60, Y), mistura('guarda', 'ergue', passa(Math.min(1, u * 1.6))), 'bravo', null, false, PAI);
    fx.fogo(p.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 1.2 });
    return snap(C.enquadra(p, 'medio', { ang: -20 }), u);
  });
  plano(q(15, 'Hinokami'), (u, T) => {                        // HINOKAMI KAGURA! grito e anel de fogo
    const t0 = q(15, 'Hinokami'), dt = T - t0; C.luz('fogo'); NEVE(); fx.neve([0, 2, 8], T); C.tremor(t0 + 0.6, 0.4);
    const p = ator('Pai', olha(2.5, 6, 2.5, 60, Y), dt < 0.6 ? 'ergue' : mistura('ergue', 'corta', sai(Math.min(1, (dt - 0.6) / 0.2))), 'gritando', null, false, PAI);
    if (dt > 0.6) fx.corteFogo(p.ponto('RightHand').toArray(), Math.PI, Math.min(1, (dt - 0.6) / 1.0), { alcance: 50, cor: '#ff7a18' });
    fx.aura(p, T, { cor: '#ff7a18', forca: 0.3 });
    return snap(C.enquadra(p, 'quase', { ang: 10 }), u, 1.5);
  });
  plano(q(15, 'Os'), (u, T) => {                              // os vizinhos na varanda, bravos, de pijama
    C.luz('noite'); NEVE(); fx.neve([-44, 8, 6], T, { raio: 10 });
    ator('Vizinho', olha(-43.6, 4.4, -30, 6, 7.9), 'bracosCruzados', 'bravo', null, false, VIZ);
    ator('Mae', olha(-43.6, 7.6, -30, 6, 7.9), 'aponta', 'bravo', null, false, VIZ);
    return snap([V(-30, 6.5, 6), V(-44, 10, 6), 48], u);
  }, { livre: true });
}
