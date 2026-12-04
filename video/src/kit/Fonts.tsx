import { staticFile } from "remotion";
export const Fonts = () => (
  <style>{`
@font-face{font-family:'Inter';src:url(${staticFile("fonts/inter.woff2")}) format('woff2');font-weight:100 900}
@font-face{font-family:'Inter';src:url(${staticFile("fonts/inter-greek.woff2")}) format('woff2');font-weight:100 900;unicode-range:U+0370-03FF}
@font-face{font-family:'Inter Tight';src:url(${staticFile("fonts/inter-tight.woff2")}) format('woff2');font-weight:100 900}
`}</style>
);
