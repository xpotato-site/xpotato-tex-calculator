# TeX関数電卓

四則演算、分数、べき乗、平方根、絶対値、sin/cos/tan、自然対数を実数の近似値として計算します。TeX形式の結果をコピー可能。用途は数値の検算。方程式、記号計算、厳密分数、テキストの組版は対象外です。

`src/` が正本。 `node build.mjs` で `dist/`、`node --test tests/model.test.mjs` で演算試験。ライセンスは `src/vendor/LICENSE`。入力は送信も保持もしません。
