/**
 * 曲と効果音の楽譜（MML）。文法は mml-fm-audio の docs/mml.md。
 * 同じ名前の行は、上から順につながる。使える音色は、同梱の 16 種だけ
 */

/** 題。ハ長調、明るくゆっくり、8 小節 */
const title = `
; メロディ（フルート）
A t96 L @73 v15 p66 q7 o5 l8
A e4.fg4>c4< b4.ag2 a4.ge4c4 a2.r4
A g4.ag4e4 f4.ga4>c4< d4.ef4b4 >c2.<r4
; 分散和音（ナイロンギター）
B @24 v13 p48 o3 l8
B cg>cegec<g <b>dgb>d<bgd <a>ea>cec<ae <f>cfa>c<afc
B cg>cegec<g <f>cfa>c<afc da>d<a<g>dgd cg>c<g<g>dgd
; ベース
C @34 v13 p64 q7 o2 l2
C cg <b>g ae f>c<
C cg f>c< dg c<g>
; メロディの切れ目で光る音（ビブラフォン）
D @11 v14 p92 o6 l8
D r1 r1 r1 r2ra>c<a
D r1 r1 r1 r2rg>c<g
`;

/** 森。ト長調、はずむ感じ、24 小節 */
const forest = `
; メロディ（矩形波。17 小節目からはフルート）
A t122 L @80 v13 p70 q6 o5 l8
A g.a16b4d4b4 >c.<b16a4g4r4 b.>c16d4<b4g4 a2r4d4
A g.a16b4d4b4 >c.d16e4c4<r4 a.b16>c4<a4f+4 g2.r4
A e.f+16g4b4g4 >c4<g4e4g4 d.e16g4b4>d4< a2.r4
A e.f+16g4b4>e4< >d4c4<g4e4 c.d16e4a4g4 f+4d4e4f+4
A @73 v15 q7 e2g2 f+2a2 d2f+2 e2.r4
A e4g4>c4<g4 f+4a4>d4c4< b2g2 d4e4f+4r4
; 裏拍の和音（エレクトリックピアノ）
C1 @4 v12 p44 q4 o4 l8
C1 [rd]4 [re]4 [rd]4 [rd]4 [rd]4 [re]4 [rd]4 [rd]4
C1 [re]4 [re]4 [rd]4 [rd]4 [re]4 [re]4 [re]4 [rd]4
C1 [re]4 [rd]4 [rd]4 [re]4 [re]4 [rd]4 [rd]4 [rd]4
C2 @4 v12 p44 q4 o4 l8
C2 [rg]4 [rg]4 [rg]4 [rf+]4 [rg]4 [rg]4 [rf+]4 [rg]4
C2 [rg]4 [rg]4 [rg]4 [rf+]4 [rg]4 [rg]4 [ra]4 [rf+]4
C2 [rg]4 [rf+]4 [rf+]4 [rg]4 [rg]4 [rf+]4 [rg]4 [rf+]4
C3 @4 v12 p44 q4 o4 l8
C3 [rb]4 [r>c<]4 [rb]4 [ra]4 [rb]4 [r>c<]4 [ra]4 [rb]4
C3 [rb]4 [r>c<]4 [rb]4 [ra]4 [rb]4 [r>c<]4 [r>c<]4 [ra]4
C3 [r>c<]4 [ra]4 [rb]4 [rb]4 [r>c<]4 [ra]4 [rb]4 [ra]4
; ベース
D @34 v14 p62 q6 o2 l8
D g4rg>d4<g4 c4rcg4c4 g4rg>d4<g4 d4rda4d4
D g4rg>d4<g4 c4rcg4c4 d4rda4d4 g4rg>d4<g4
D e4reb4e4 c4rcg4c4 g4rg>d4<g4 d4rda4d4
D e4reb4e4 c4rcg4c4 <a4ra>e4<a4> d4rda4d4
D c4rcg4c4 d4rda4d4 <b4rb>f+4<b4> e4reb4e4
D c4rcg4c4 d4rda4d4 g4rg>d4<g4 d4rda4d4
; 返事をするように光る音（ビブラフォン）
E @11 v13 p90 o5 l8
E r1 r2rg>c<g r1 r2rf+a>d<
E r1 r2rg>c<g r1 r2rgb>d<
E r1 r1 r1 r2rf+a>d<
E r1 r1 r1 r1
E [eg>c<g]2 [df+af+]2 [df+bf+]2 [egbg]2
E [eg>c<g]2 [df+af+]2 [dgbg]2 r1
R v13 p64 l8
R [bd ch sd ch bd bd sd ch]7 bd ch sd ch bd sd lt lt
R [bd ch sd ch bd bd sd ch]7 bd ch sd sd lt lt ht sd
R [bd ch ch ch sd ch ch ch]7 bd ch sd ch bd sd lt lt
`;

/** ボス。ホ短調、低い音で急ぐ感じ、16 小節 */
const boss = `
; メロディ（のこぎり波）
A t152 L @81 v14 p70 q6 o4 l8
A e4r<b>e4g4 f+4re<b2> c4reg4e4 d4rf+a4f+4
A e4r<b>e4g4 b4rag2 >c4r<bg4e4 d+4f+4b2
A >c4r<ba4e4 a4rb>c2< b4rge4g4 e2.r4
A >c4r<bg4>c4< >d4r<a>d4<a4 b4ra+b4>d+4< b2r4<b4>
; 休まず動く 16 分音符（ハープシコード）
B @6 v11 p92 q5 o4 l16
B [egbg]4 [egbg]4 [eg>c<g]4 [df+af+]4
B [egbg]4 [egbg]4 [eg>c<g]4 [d+f+bf+]4
B [ea>c<a]4 [ea>c<a]4 [egbg]4 [egbg]4
B [eg>c<g]4 [df+af+]4 [d+f+bf+]4 [d+f+bf+]4
; ベース
C @34 v15 p60 q5 o2 l8
C [ee>e<e]2 [ee>e<e]2 [cc>c<c]2 [dd>d<d]2
C [ee>e<e]2 [ee>e<e]2 [cc>c<c]2 <[bb>b<b]2>
C <[aa>a<a]2 [aa>a<a]2> [ee>e<e]2 [ee>e<e]2
C [cc>c<c]2 [dd>d<d]2 <[bb>b<b]2 [bb>b<b]2>
R v14 p64 l8
R [bd ch sd ch bd bd sd ch]7 bd ch sd ch sd sd lt lt
R [bd ch sd ch bd bd sd ch]7 bd sd bd sd lt lt ht sd
`;

/** クリア。ハ長調、4 小節。繰り返さない */
const clear = `
A t132 @80 v14 p68 q7 o5 l8
A ceg>c<g4>e4< f4aa>c4<a4 g4bb>d4<b4 >c4ccc2<
; 分散和音（ビブラフォン）
B @11 v13 p90 o5 l16
B [ceg>c<]4 [cfa>c<]4 [dgb>d<]4 [eg>c<g]2 >c2<
; 和音（オルガン）
C1 @19 v11 p44 o4 l1 c c d e
C2 @19 v11 p64 o4 l1 e f g g
C3 @19 v11 p84 o4 l1 g a b >c<
; ベース
D @34 v14 p60 q7 o2 l8
D c4.cg4c4 f4.f>c4<f4 g4.g>d4<g4 c4ccc2
R v14 p64 l8
R bd4 sd4 bd bd sd4 bd4 sd4 bd bd sd4 bd4 sd4 bd bd sd sd bd4 bd bd cy2
`;

export const SONGS = { title, forest, boss, clear };
export type SongId = keyof typeof SONGS;

/** 効果音は、全部で同時に 4 音まで */
export const EFFECTS = {
  /** 敵を倒した。軽く上がる */
  pop: 'A t200 @24 v13 p64 o5 l32 b >e g16',
  /** 木の実を取った。鈴の 2 音 */
  fruit: 'A t200 @112 v14 p64 o6 l16 g >c',
  /** 姿が変わった。のぼる分散和音 */
  grow: 'A t150 @80 v14 p60 o4 l16 c e g >c e g >c4\nA1 @112 v14 p70 o5 l16 c e g >c e g >c4',
  /** 強さだけが上がった */
  stronger: 'A t180 @11 v15 p64 o5 l16 c g >c8',
  /** 仲間になった。小鳥の声 */
  friend: 'A t150 @73 v15 p60 o6 l16 e g e g >c8\nA1 @11 v14 p70 o5 l8 c e g',
  /** 当たった。鈍い音と、下がる音 */
  hurt: 'R t180 v15 p64 l16 sd lt r8\nA @34 v15 p64 o3 l16 a e c8\nA1 @81 v15 p64 o4 l16 a e c8',
  /** 大きな攻撃の合図 */
  warn: 'A t160 @6 v15 p64 o5 l16 e r e r e8\nA1 @81 v15 p64 o4 l16 b- r b- r b-8',
  /** やられた。ゆっくり下がる */
  lost: 'A t120 @73 v15 p64 o5 l8 g f+ f e4\nA1 @11 v14 p64 o4 l8 b b- a g+4',
};
export type EffectId = keyof typeof EFFECTS;
