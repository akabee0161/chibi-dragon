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

/** 雲。ヘ長調、ふわふわした 3 拍子、24 小節 */
const cloud = `
; メロディ（フルート。17 小節目からはビブラフォンも重なる）
A t108 L @73 v15 p66 q7 o5 l8
A >c2<a4 >d4.c<a4 b-2>d4< >c2.< a4b->cd4< >c4<a4f4 g4.ab-4 g2r4
A >c2<a4 >d4.c<a4 b-2>d4< >c2.< a4b->cf4< >d4c4<a4 b-4.ag4 f2r4
A >d2f4< >e4.dc4< >c2e4< >d2.< b-4>d4<b-4 g4.ab-4 a2. g2r4
; ふわふわ上下する分散和音（ナイロンギター）
B @24 v13 p46 q8 o3 l8
B fa>cfc<a dfa>d<af <b->dfb-fd ceg>c<ge fa>cfc<a dfa>d<af gb->dgd<b- cegb-ge
B fa>cfc<a dfa>d<af <b->dfb-fd ceg>c<ge fa>cfc<a dfa>d<af cegb-ge fa>cfc<a
B <b->dfb-fd ceg>c<ge <a>ceaec dfa>d<af gb->dgd<b- cegb-ge fa>cfc<a cegb-ge
; 2 拍目と 3 拍目の和音（エレクトリックピアノ）
C1 @4 v12 p40 q5 o4 l4
C1 raa raa rb-b- rgg raa raa rb-b- rb-b-
C1 raa raa rb-b- rgg raa raa rb-b- raa
C1 rb-b- rgg raa raa rb-b- rb-b- raa rb-b-
C2 @4 v12 p84 q5 o4 l4
C2 rff rff rff ree rff rff rdd ree
C2 rff rff rff ree rff rff ree rff
C2 rff ree ree rff rdd ree rff ree
; ベース
D @34 v14 p62 q7 o2 l4
D f2>c4< d2a4 <b-2>f4 c2g4 f2>c4< d2a4 g2>d4< c2g4
D f2>c4< d2a4 <b-2>f4 c2g4 f2>c4< d2a4 c2g4 f2>c4<
D <b-2>f4 c2g4 <a2>e4 d2a4 g2>d4< c2g4 f2>c4< c2g4
; 雲の間で光る音（ビブラフォン）
E @11 v13 p92 o5 l8
E r2. r2. r2. rcegr4 r2. r2. r2. rceb-r4
E r2. r2. r2. rcegr4 r2. r2. r2. rfa>c<r4
E f2b-4 g2.  e2a4 f2.  d2g4 e2. f2. rceb-r4
R v11 p64 l4
R [bd ch ch]23 bd ch8 ch8 ch
`;

/** 嵐。イ短調、休まず前へ進む感じ、24 小節 */
const storm = `
; メロディ（のこぎり波。17 小節目からはフルート）
A t138 L @81 v14 p68 q6 o4 l8
A a4.b>c4<a4 b4.ag4d4 f4.ga4>c4< b2.r4 >c4.de4c4< >d4.c<b4g4 a4f4g+4b4 a2.r4
A a4.b>c4<a4 b4.ag4d4 f4.ga4>c4< b4r4g+4b4 >e4.dc4e4< >d4.ef4d4< >c4<a4b4g+4 a2.r4
A @73 v15 q7 >>c2<a2 b2>d2< >e2.d4 c2<a2 >d4.c<a4f4 >c4.<ba4e4 g+4b4>d4<b4 >e2<b4g+4<
; 雨のように続く音（ナイロンギター）
B @24 v14 p44 q6 o3 l8
B [a>cec<]2 [gb>d<b]2 [fa>c<a]2 [eg+bg+]2 [a>cec<]2 [gb>d<b]2 fa>c<aeg+bg+ [a>cec<]2
B [a>cec<]2 [gb>d<b]2 [fa>c<a]2 [eg+bg+]2 [a>cec<]2 [gb>d<b]2 fa>c<aeg+bg+ [a>cec<]2
B [fa>c<a]2 [gb>d<b]2 [cege]2 [a>cec<]2 [dfaf]2 [a>cec<]2 [eg+bg+]2 [eg+bg+]2
; うすい和音（オルガン）
C1 @19 v10 p36 o4
C1 c1 <b1> c1 <b1> c1 <b1> c2<b2> c1
C1 c1 <b1> c1 <b1> c1 <b1> c2<b2> c1
C1 c1 <b1> e1 c1 d1 c1 <b1> <b1>
C2 @19 v10 p92 o4
C2 e1 d1 f1 e1 e1 d1 f2e2 e1
C2 e1 d1 f1 e1 e1 d1 f2e2 e1
C2 f1 d1 g1 e1 f1 e1 e1 e1
; 前へ走るベース
D @34 v14 p62 q6 o2 l8
D <a4aaa4>a<a> <g4ggg4>g<g> f4fff4>f<f e4eee4>e<e <a4aaa4>a<a> <g4ggg4>g<g> f4ffe4ee <a4aaa4>a<a>
D <a4aaa4>a<a> <g4ggg4>g<g> f4fff4>f<f e4eee4>e<e <a4aaa4>a<a> <g4ggg4>g<g> f4ffe4ee <a4aaa4>a<a>
D f4fff4>f<f <g4ggg4>g<g> c4ccc4>c<c <a4aaa4>a<a> d4ddd4>d<d <a4aaa4>a<a> e4eee4>e<e e4eee4>e<e
R v13 p64 l8
R [bd ch sd ch bd bd sd ch]7 bd ch sd ch lt lt sd sd
R [bd ch sd ch bd bd sd ch]7 bd ch sd ch sd lt lt ht
R [bd ch ch ch sd ch ch ch]6 bd ch sd ch bd ch sd ch bd sd lt lt sd sd ht ht
`;

/** 雪山。ニ長調、澄んだ静かな感じ、24 小節 */
const snow = `
; メロディ（ビブラフォン。17 小節目からはフルート）
A t115 L @11 v15 p66 q8 o5 l8
A f+2a4>d4< >c+2<a4e4 b2f+4b4 a2.r4 g4.ab4>d4< a2f+2 g4.f+e4g4 e2.r4
A f+2a4>d4< >c+2<a4e4 b2f+4b4 a4>c+4<f+4a4 b4.ag4b4 a4g4e4c+4 d2f+4a4 d2.r4
A @73 v15 q7 >d2<b4f+4 >c+2<a4f+4 b4.>c+d4<b4 a2.r4 g4.ab4g4 >c+4<b4a4e4 f+2a4>d4< >c+2.<r4
; 静かに上下する分散和音（ナイロンギター）
B @24 v13 p46 q8 o3 l8
B da>df+<a>f+d<a <a>ea>c+<e>c+<ae <b>f+b>d<f+>d<bf+ <f+>c+f+ac+af+c+ <g>dgbdbgd da>df+<a>f+d<a eb>eg<b>ge<b <a>ea>c+<e>c+<ae
B da>df+<a>f+d<a <a>ea>c+<e>c+<ae <b>f+b>d<f+>d<bf+ <f+>c+f+ac+af+c+ <g>dgbdbgd <a>ea>c+<e>c+<ae da>df+<a>f+d<a da>df+<a>f+d<a
B <b>f+b>d<f+>d<bf+ <f+>c+f+ac+af+c+ <g>dgbdbgd da>df+<a>f+d<a eb>eg<b>ge<b <a>ea>c+<e>c+<ae da>df+<a>f+d<a <a>ea>c+<e>c+<ae
; うすい和音（オルガン）
C1 @19 v10 p36 o4 l1
C1 f+ e f+ f+ g f+ g e
C1 f+ e f+ f+ g e f+ f+
C1 f+ f+ g f+ g e f+ e
C2 @19 v10 p92 o4 l1
C2 a a b a b a b a
C2 a a b a b a a a
C2 b a b a b a a a
; ベース
D @34 v13 p62 q7 o2
D d2a2 <a2>e2 <b2>f+2 <f+2>c+2 <g2>d2 d2a2 e2b2 <a2>e2
D d2a2 <a2>e2 <b2>f+2 <f+2>c+2 <g2>d2 <a2>e2 d2a2 d2a2
D <b2>f+2 <f+2>c+2 <g2>d2 d2a2 e2b2 <a2>e2 d2a2 <a2>e2
; 雪が光るような音（鈴）
E @112 v12 p90 o5 l8
E r1 r1 r1 r2rf+a>c+< r1 r1 r1 r2ra>c+e<
E r1 r1 r1 r1 r1 r1 r1 r2rf+a>d<
E r1 r1 r1 r2rf+a>d< r1 r1 r1 r2ra>c+e<
R v10 p64 l8
R [bd4 ch ch r4 ch ch]23 bd4 ch ch ch ch ch4
`;

/** 星空。イ長調、広い空を前へ進む感じ、24 小節 */
const star = `
; メロディ（矩形波。17 小節目からはフルート）
A t130 L @80 v13 p68 q7 o4 l8
A e4a4>c+4.<b b2g+4e4 f+4a4>c+4.e< >d2<a2 >c+4.<ba4e4 g+4.ab2 a4.f+d4f+4 e2.r4
A e4a4>c+4.<b b2g+4e4 f+4a4>c+4.e< >f+4.ed4<a4 b4.af+4a4 b4>c+4d4<b4 a4.ea4>c+4< a2.r4
A @73 v15 >>c+2<a4>c+4 d4.ef+4d4 e2c+4<a4 b2.r4 >d4.c+<b4>d4 f+4e4d4<a4 b4.>c+d4e4 e2<b4g+4<
; 星がまたたくような分散和音（ナイロンギター）
B @24 v14 p46 q7 o3 l8
B <a>ea>c+<e>c+<ae eb>eg+<b>g+e<b <f+>c+f+ac+af+c+ da>df+<a>f+d<a <a>ea>c+<e>c+<ae eb>eg+<b>g+e<b da>df+<a>f+d<a eb>eg+<b>g+e<b
B <a>ea>c+<e>c+<ae eb>eg+<b>g+e<b <f+>c+f+ac+af+c+ da>df+<a>f+d<a da>df+<a>f+d<a eb>eg+<b>g+e<b <a>ea>c+<e>c+<ae <a>ea>c+<e>c+<ae
B <f+>c+f+ac+af+c+ da>df+<a>f+d<a <a>ea>c+<e>c+<ae eb>eg+<b>g+e<b <b>f+b>d<f+>d<bf+ da>df+<a>f+d<a eb>eg+<b>g+e<b eb>eg+<b>g+e<b
; うすい和音（オルガン）
C1 @19 v10 p36 o4 l1
C1 e e f+ f+ e e f+ e
C1 e e f+ f+ f+ e e e
C1 f+ f+ e e f+ f+ e e
C2 @19 v10 p92 o4 l1
C2 a g+ a a a g+ a g+
C2 a g+ a a a g+ a a
C2 a a a g+ b a g+ g+
; 前へ進むベース
D @34 v14 p62 q6 o2 l8
D <a4aaa4>e4 e4eee4b4 <f+4f+f+f+4>c+4 d4ddd4a4 <a4aaa4>e4 e4eee4b4 d4ddd4a4 e4eee4b4
D <a4aaa4>e4 e4eee4b4 <f+4f+f+f+4>c+4 d4ddd4a4 d4ddd4a4 e4eee4b4 <a4aaa4>e4 <a4aaa4>e4
D <f+4f+f+f+4>c+4 d4ddd4a4 <a4aaa4>e4 e4eee4b4 <b4bbb4>f+4 d4ddd4a4 e4eee4b4 e4eee4b4
; メロディの切れ目で光る音（ビブラフォン）
E @11 v14 p90 o5 l8
E r1 r1 r1 r1 r1 r1 r1 r2reg+b
E r1 r1 r1 r1 r1 r1 r1 r2rea>c+<
E r1 r1 r1 r2reg+b r1 r1 r1 r2reg+b
R v12 p64 l8
R [bd ch ch ch sd ch ch ch]7 bd ch sd ch bd sd lt lt
R [bd ch ch ch sd ch ch ch]7 bd ch sd ch lt lt ht sd
R [bd ch sd ch bd bd sd ch]7 bd ch sd ch lt lt sd sd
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

export const SONGS = { title, forest, cloud, storm, snow, star, boss, clear };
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
  /** 雲が消えた。やわらかく抜ける音 */
  poof: 'A t200 @73 v15 p64 o5 l32 e g >c< a16\nR v13 p64 l16 ch ch r8',
  /** 氷が割れた。高くはじける音 */
  crack: 'A t200 @112 v14 p64 o6 l32 >e< b g e\nR v13 p64 l16 sd ch',
  /** ハチドリが弾を消した。小さな 2 音 */
  swat: 'A t200 @11 v14 p64 o6 l32 e b r16',
  /** 炎を吹いた。低くひろがる音 */
  flame: 'A t150 @81 v15 p64 o2 l16 c e g >c <b- g e c r4\nR v14 p64 l8 lt oh lt oh r4',
  /** 風が吹く。上がって下がる笛の音 */
  wind: 'A t150 @73 v15 p64 o5 l32 c d e f g a b >c d c< b a g f e d c8\nR v13 p64 l8 ch oh r4 ch',
  /** かみなりが落ちた。はじける音と、低くひびく音 */
  thunder: 'R t170 v15 p64 l16 cy lt r8 lt8 r4\nA @81 v15 p64 o3 l32 b f e- c <a e- c8 r8 r4',
  /** やられた。ゆっくり下がる */
  lost: 'A t120 @73 v15 p64 o5 l8 g f+ f e4\nA1 @11 v14 p64 o4 l8 b b- a g+4',
};
export type EffectId = keyof typeof EFFECTS;
