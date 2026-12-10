# Catálogo de assets (gerado do PACOTE_BUDUGUINHA)

Tudo aqui veio das places e malhas do pacote. Nomes exatos para usar na cena.

## Personagens (`ator("Nome", ...)`)

| Nome | Veio de | Altura (studs) | Acessórios |
|---|---|---|---|
| Buduguinha | LUVAS2 | 5.1 | Luz1, Luz2, Luz3, Luz4, MessyHair, body_geom |
| Zeca | LUVAS2 | 5.2 | Pal Hair, body_geom |
| Lia | LUVAS2 | 5.1 | LongRedHair, Mochila, body_geom |
| Duda | LUVAS2 | 5.2 | Cabelo, body_geom |
| Enzo | LUVAS2 | 5.7 | MessyHair, body_geom |
| Vo | LUVAS2 | 5.6 | Enfeite, LavanderHair |
| LiaA | LUVAS2 | 5.8 | Cabelo, Enfeite, body_geom |
| DudaR | LUVAS2 | 5.8 | Cabelo, body_geom |
| EnzoT | LUVAS2 | 7.8 | Cabelo, body_geom |
| BuduG | LUVAS2 | 6.9 | Cabelo, body_geom |
| Vovo | LUVAS2 | 6.0 | Cabelo, body_geom |
| Prefeito | LUVAS2 | 5.7 | BrownCharmerHair, Enfeite |
| ZecaF | LUVAS2 | 5.7 | Cabelo, Cabelo2, Enfeite, body_geom |
| Menina | LUVAS2 | 5.1 | LongStraightHair |
| Mae | LUVAS2 | 5.7 | SidePonytail |
| Estatua | LUVAS2 | 23.2 | Luz1, Luz2, Luz3, Luz4, MessyHair, body_geom |
| Senhor | LUVAS2 | 5.7 | RedBeanieWithHair, Velho |
| Reverso | LUVAS2 | 6.8 | Cabelo, OlhoBorda, OlhoBranco, OlhoV, body_geom |
| Colecionador | LUVAS2 | 9.3 | Capa, CoroaBase, CoroaJoia, CoroaPonta, Costura, Luva … |
| Nina | LUVAS2 | 5.2 | LongStraightHair |
| Caio | LUVAS2 | 5.2 | Hat1 |
| Ivo | LUVAS2 | 5.7 | RedBeanieWithHair |
| Rosa | LUVAS2 | 5.7 | LavanderHair |
| Davi | LUVAS2 | 5.7 | BrownCharmerHair |
| Beto | LUVAS2 | 5.8 | MessyHair |
| Rei | LUVAS2 | 6.1 | Barba, BarbaPonta, Botao, CabeloLado, CabeloTras, Capa … |
| Sombra | LUVAS2 | 5.2 | MessyHair, Olho |
| Guarda1 | LUVAS2 | 5.8 | Elmo, ElmoT, Peito, Pluma |
| Guarda2 | LUVAS2 | 5.7 | Elmo, ElmoT, Peito, Pluma |
| Lara | MONSTRO | 3.4 | LongStraightHair |
| Vizinho | MONSTRO | 5.7 | Aba, Copa, Fita |
| Padeiro | MONSTRO | 5.8 | MessyHair |
| Bruno | NEBLINA | 5.2 | Pal Hair |
| Pai | NEBLINA | 5.6 | BrownCharmerHair, Extra |
| BuduKid | NEBLINA | 3.6 | MessyHair |
| Ela | NEBLINA | 5.1 | Coroa, Extra, LongStraightHair, Vestido |
| BrunoKid | NEBLINA | 3.6 | Pal Hair |
| ElaS | NEBLINA | 5.2 | Coroa, Extra, LongStraightHair, Vestido |

Heróis gerados (malha real do pacote, textura recriada): BuduG e Reverso (galáxia), LiaA (água), DudaR (raio), EnzoT (terra), ZecaF (fogo).
Use `{ base: "Nina" }` nas opções do `ator` para criar outro boneco com o corpo de um do catálogo (ex.: `ator("Menina2", pes, "empe", "feliz", null, false, { base: "Nina", camisa: "#3fa34d" })`).

## Cenários (`await C.cenario("nome")` no começo da cena)

| Nome | Peças | Caixa (min → max) |
|---|---|---|
| casa_da_mae | 149 | [-15.55, -200.6, -13.156] → [34.05, 13.8, 36.5] |
| casa_da_vo | 1009 | [-1.0057, -201.1727, -41.0] → [340.6, 15.2828, 12.6] |
| cidade_luvas | 3014 | [-171.8437, 0.015, -171.4241] → [168.2355, 59.0, 169.4342] |
| lago | 228 | [-43.6, -14.0, -540.0] → [10.9, 60.0, -50.0] |
| lote_ovo | 85 | [157.4206, 17.548, -157.6802] → [210.1804, 20.6472, -92.2772] |
| obby_ovo | 439 | [24.2683, 17.5126, -49.9198] → [78.896, 30.1602, -16.4308] |
| outra_cidade | 799 | [940.0, -2.0, -96.0] → [1062.0, 127.6, 137.5] |
| praca_castelo | 874 | [-60.0, -2.0, -162.0] → [62.0, 127.6, 71.5] |
| praca_monstro | 796 | [-60.0, -2.0, -162.0] → [62.0, 127.6, 71.5] |
| praca_neblina | 1316 | [-76.5, -0.2, -241.5] → [82.5, 20.456, 71.5] |
| quarto | 186 | [287.0, -1.5, -52.5] → [322.0, 17.456, 1.0] |
| quarto_neblina | 187 | [287.0, -1.5, -52.5] → [322.0, 17.456, 1.0] |
| sala_do_trono | 89 | [-95.0, -200.0, -13.0] → [0.0, 16.2, 7.0] |
| salao | 211 | [-320.0, -0.2, -32.0] → [-280.0, 28.0, 32.0] |

## Objetos (`C.obj("Nome", [x, y, z], { ang, esc, id })`)

Agua, Almofada, Balao1, Balao2, Balao3, Balao4, Balao5, Balao6, Baleia, Bandeiras, Bandeja, Barco, Barco2, BarcoP, Barril, BatataPorcao, Bebe, Bicicleta, Bilhete, Bilhete2, Bola, Boliche, Bolo, Cadeira, CadeiraR, CadeiraS, Carro, Carruagem, Cartaz1, Cartaz2, Cartaz3, Cartaz4, CasaB, Celular, ChapeuPadeiro, Chinelo, Cobertor, Copo, Corda, CordaP, Coroa, Dragao, Envelope, Escada, Ficha, Fogueira, Gol, Guardanapo, Lanterna, LataRefri, Linha1, Linha2, Meias, Mesa, MesaR, MesinhaS, Monstro, Muro, Ninho, Nota30, Nuvem, Nuvem1, Nuvem2, Nuvem3, Nuvem4, NuvemChuva, Pao, Papelzinho, Pasta, Pedra, Peixe, Pia, Picture, PipaC, PipaM, Pizza, Pizza2, Placa, Placar, Podio, Portas, Prato, Prato2, Prato3, Prato4, Quepe, Raios, ReiChao, Relogio, SeteAcordado, SeteDorme, Sofa, SofaL, Sol, SombraRei, TapeteTrono, Tenis, TigelaCereal, Trouxa, Varal, Vela1, Vela2, Vela3, baywood Ceiling Light, baywood badge

## Malhas soltas (`C.malha("nome", [x, y, z], { esc, ang, cor })`)

luvaGalaxia, luvaVelha, cabeloSaiyan, luvaFogo, luvaAgua, luvaRaio, luvaTerra, CabAgua, CabFogo, pedra, vestido, coroa (a pedra tem 56 studs: use esc 0.1 a 0.3)

## Sons (`assets/sons`, use o nome sem .mp3 na partitura.json)

apito, bass, boing, cellow, choir, correct, crowdahh, crowdooh, ding, dun, e_agua, e_batidas, e_bebe_soco, e_boom, e_buzina, e_cavalo, e_coracao, e_espada, e_festa, e_fosforo, e_gasp, e_glitch, e_grilos, e_grito, e_nenem, e_palmas, e_passos, e_rangido, e_relogio, e_riso, e_risos, e_sopro, e_tapete, e_trote, e_trovao, e_vaia, evil, evil2, gasp1, gasp2, gasp_f, gasp_multi, impact, kids, lv_agua, lv_carga, lv_explode, lv_fogo, lv_gelo, lv_magia, lv_palma, lv_para, lv_raio, lv_sino, lv_tec, lv_terra, lv_toque, lv_voo, m_flow, m_fofa, m_mist, m_piano, m_piano2, m_pizz, m_soft, m_susp, m_susphh, m_triunfo, mouthpop, notif, ooh, pop, pop1, pop2, quack, rei_ri, riser, scratch, scream, stab, stab2, star, sub, tcharam, trombone, what, whoosh1, whoosh2, wow, yay

- **vila_feudal** (gerado, não veio de place): vila do Japão feudal com pagode, torii, casas de 2 andares, lanternas de pedra e de papel, pinheiros, cerejeiras, muro e montanhas-pilar. Coordenadas em `references/direcao.md`.
