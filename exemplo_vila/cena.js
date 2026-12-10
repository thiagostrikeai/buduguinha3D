export default async function (C) {
  const { plano, ator, olha, V } = C;
  await C.cenario('vila_feudal');
  const Y = 0.3;
  const UNI = { camisa: '#1b1b24', calca: '#1b1b24', mangaLonga: true, sapato: '#2a2420', faixa: '#ecebe4' };
  const BUDU = { ...UNI, haori: { cor: '#15171a', cor2: '#2f9e5b', padrao: 'ondas' }, espada: 'cintura', semLuva: true };
  const RAP = { ...UNI, haori: { cor: '#f3c22c', cor2: '#ff6f12', padrao: 'raio' }, espada: 'cintura', polainas: '#ecebe4', semLuva: true };
  const cena = () => {
    const b = ator('Buduguinha', olha(-1.8, 14, 0, 60, Y), 'empe', 'feliz', null, false, BUDU);
    const z = ator('Zeca', olha(1.8, 14, 0, 60, Y), 'empe', 'feliz', null, false, RAP);
    return [b, z];
  };
  plano(0, () => { C.luz('ouro'); cena(); return [V(0, 5.2, 25), V(0, 6.5, -20), 52]; }, { livre: true });
  plano(1, () => { C.luz('noite'); cena(); return [V(-3, 4.2, 23), V(2, 5.2, -10), 50]; }, { livre: true });
}
