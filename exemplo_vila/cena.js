export default async function (C) {
  const { plano, ator, olha, V } = C;
  await C.cenario('vila_feudal');
  const Y = 0.3;
  const UNI = { camisa: '#1b1b24', calca: '#1b1b24', mangaLonga: true, sapato: '#2a2420', faixa: '#ecebe4' };
  const BUDU = { ...UNI, haori: { cor: '#1f4f8a', cor2: '#dbeaff', padrao: 'ondas' }, espada: 'cintura', semLuva: true };
  const RAP = { ...UNI, haori: { cor: '#f2f4f8', cor2: '#2f7dff', padrao: 'raio' }, espada: 'cintura', polainas: '#ecebe4', semLuva: true };
  const cena = () => {
    const b = ator('Buduguinha', olha(-1.8, 14, 0, 60, Y), 'empe', 'feliz', null, false, BUDU);
    const z = ator('Zeca', olha(1.8, 14, 0, 60, Y), 'empe', 'feliz', null, false, RAP);
    return [b, z];
  };
  plano(0, () => { C.luz('ouro'); cena(); return [V(0, 5.2, 25), V(0, 6.5, -20), 52]; }, { livre: true });
  plano(1, () => { C.luz('noite'); cena(); return [V(-3, 4.2, 23), V(2, 5.2, -10), 50]; }, { livre: true });
}
