// Archivos de origen del cuerpo. Se bajan una vez a node_modules/.cache/cuerpo y se comprueban con su sha256.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const RAW = "https://raw.githubusercontent.com";
const FILES = {
  "male.glb": [`${RAW}/slfresh/fitmitwith-anatomy-atlas/4120ee68b6604b8f2f69105d6de6166fad4734c4/models/full-body-male-mobile.glb`, "d80bebc4045069b660ca8e7afe599d76d15ccc7d96410b3727c600ef01d24e54"],
  "skin.stl": [`${RAW}/Kevin-Mattheus-Moerman/BodyParts3D/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data/stl/FMA7163.stl`, "c7762a9b5044a7329ac99403b42551571a28325472103cf1900c379cd8dfcfb7"],
  "hand.npz": [`${RAW}/thomasmikava/muscle-map-svg/dcdb6fc3f97352b9de9ff482f97358aeccab830d/anatomy_svg/assets/hand-skin-reference.npz`, "7642c6ad230c7638dacda4ccf420f9ed25d5c990bc72c61a711a69989e450bd5"],
};

export async function source(name) {
  const [url, sha] = FILES[name], dir = "node_modules/.cache/cuerpo", path = `${dir}/${name}`;
  if (!existsSync(path)) {
    mkdirSync(dir, { recursive: true });
    const res = await fetch(url);
    if (!res.ok) throw new Error(`No se pudo bajar ${name}: ${res.status}`);
    writeFileSync(path, Buffer.from(await res.arrayBuffer()));
  }
  const b = readFileSync(path);
  if (createHash("sha256").update(b).digest("hex") !== sha) throw new Error(`${name} no es el archivo esperado (sha256).`);
  return b;
}
