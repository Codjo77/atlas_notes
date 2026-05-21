import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const projectRoot = path.resolve(currentDir, "..");
const outputDir = path.join(projectRoot, "public", "media");
const outputFile = path.join(outputDir, "atlas-demo.mp4");

fs.mkdirSync(outputDir, { recursive: true });

const fontFile = "C\\:/Windows/Fonts/segoeui.ttf";
const fontBoldFile = "C\\:/Windows/Fonts/segoeuib.ttf";

function text(content) {
  return `drawtext=fontfile='${fontFile}':${content}`;
}

function textBold(content) {
  return `drawtext=fontfile='${fontBoldFile}':${content}`;
}

const filter = [
  "drawbox=x=64:y=38:w=1152:h=644:color=0x0d1612:t=fill",
  "drawbox=x=64:y=38:w=1152:h=56:color=0x13211b:t=fill",
  "drawbox=x=82:y=56:w=180:h=18:color=0x3ba37a:t=fill",
  textBold("text='Atlas Notes':x=94:y=66:fontsize=32:fontcolor=0xe8f2ed:borderw=1:bordercolor=0x000000"),
  text("text='Demo complete en francais':x=420:y=114:fontsize=24:fontcolor=0xc1d3ca:borderw=1:bordercolor=0x000000"),
  "drawbox=x=64:y=94:w=292:h=588:color=0x0b120f:t=fill",
  "drawbox=x=84:y=122:w=252:h=42:color=0x1b2e26:t=fill",
  "drawbox=x=84:y=178:w=252:h=32:color=0x121f1a:t=fill",
  "drawbox=x=84:y=218:w=252:h=32:color=0x121f1a:t=fill",
  "drawbox=x=84:y=258:w=252:h=32:color=0x121f1a:t=fill",
  text("text='Categories':x=96:y=182:fontsize=18:fontcolor=0xa8beb2:borderw=1:bordercolor=0x000000"),
  text("text='Marketing':x=96:y=222:fontsize=16:fontcolor=0xe5efe9:borderw=1:bordercolor=0x000000"),
  text("text='Business':x=96:y=262:fontsize=16:fontcolor=0xe5efe9:borderw=1:bordercolor=0x000000"),
  "drawbox=x=380:y=94:w=836:h=58:color=0x0f1915:t=fill",
  "drawbox=x=380:y=152:w=836:h=54:color=0x0f1915:t=fill",
  "drawbox=x=420:y=236:w=760:h=412:color=0x111c17:t=fill",
  "drawbox=x=430:y=560:w=740:h=118:color=0x000000@0.62:t=fill",
  textBold("text='Etape 1 - creer une categorie':x=460:y=598:fontsize=42:fontcolor=0xf2fbf5:borderw=2:bordercolor=0x000000:enable='between(t,0,4)'"),
  textBold("text='Etape 2 - ecrire dans la note':x=460:y=598:fontsize=42:fontcolor=0xf2fbf5:borderw=2:bordercolor=0x000000:enable='between(t,4,8)'"),
  textBold("text='Etape 3 - archiver puis retrouver':x=460:y=598:fontsize=40:fontcolor=0xf2fbf5:borderw=2:bordercolor=0x000000:enable='between(t,8,12)'"),
  "drawbox=x=470:y=292:w=520:h=46:color=0x1d3328:t=fill:enable='between(t,0,1.2)'",
  text("text='Copywriting - accroches qui convertissent':x=488:y=320:fontsize=20:fontcolor=0xe6f2ea:borderw=1:bordercolor=0x000000:enable='between(t,0,1.2)'"),
  "drawbox=x=470:y=344:w=620:h=12:color=0x6f847a:t=fill:enable='between(t,1,2.5)'",
  "drawbox=x=470:y=370:w=570:h=12:color=0x6f847a:t=fill:enable='between(t,2.2,3.8)'",
  "drawbox=x=470:y=396:w=490:h=12:color=0x6f847a:t=fill:enable='between(t,3.5,5)'",
  text("text='Probleme clair, promesse claire, preuve visible.':x=470:y=428:fontsize=18:fontcolor=0xc9d7d0:borderw=1:bordercolor=0x000000:enable='between(t,1.3,6)'"),
  "drawbox=x=470:y=442:w=640:h=86:color=0x182a21:t=fill:enable='between(t,4.5,6.8)'",
  text("text='Bloc idee - tester 3 variantes de titre chaque jour.':x=488:y=490:fontsize=17:fontcolor=0xe9d788:borderw=1:bordercolor=0x000000:enable='between(t,4.5,6.8)'"),
  "drawbox=x=458:y=552:w=170:h=32:color=0x294f3d:t=fill:enable='between(t,6.1,8.3)'",
  text("text='Tag - Copywriting':x=470:y=572:fontsize=14:fontcolor=0xe6f2ea:borderw=1:bordercolor=0x000000:enable='between(t,6.1,8.3)'"),
  "drawbox=x=640:y=552:w=130:h=32:color=0x2e4239:t=fill:enable='between(t,6.4,8.6)'",
  text("text='Etat - Termine':x=652:y=572:fontsize=14:fontcolor=0xe6f2ea:borderw=1:bordercolor=0x000000:enable='between(t,6.4,8.6)'"),
  "drawbox=x=782:y=552:w=130:h=32:color=0x2e4239:t=fill:enable='between(t,6.7,8.9)'",
  text("text='Archive':x=820:y=572:fontsize=14:fontcolor=0xe6f2ea:borderw=1:bordercolor=0x000000:enable='between(t,6.7,8.9)'"),
  "drawbox=x='470+mod(130*t,500)':y=344:w=3:h=34:color=0x8ae3ba:t=fill:enable='between(t,1,9.5)'",
  "drawbox=x=84:y=332:w=252:h=40:color=0x2e5a47:t=fill:enable='between(t,8.6,11.8)'",
  text("text='Notes archivees (12)':x=96:y=358:fontsize=15:fontcolor=0xe6f2ea:borderw=1:bordercolor=0x000000:enable='between(t,8.6,11.8)'"),
  textBold("text='Tout reste propre et facile a retrouver.':x=460:y=642:fontsize=26:fontcolor=0x8bdcb6:borderw=1:bordercolor=0x000000:enable='between(t,9,12)'"),
].join(",");

const args = [
  "-y",
  "-f",
  "lavfi",
  "-i",
  "color=c=0x060b08:s=1280x720:r=30:d=12",
  "-vf",
  filter,
  "-c:v",
  "libx264",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  outputFile,
];

const result = spawnSync(ffmpegInstaller.path, args, {
  encoding: "utf8",
});

if (result.stdout) {
  process.stdout.write(result.stdout);
}
if (result.stderr) {
  process.stderr.write(result.stderr);
}
if (result.error) {
  console.error("ffmpeg execution error:", result.error.message);
}
if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

console.log(`Demo video generated: ${outputFile}`);
