// v37 : alleger.mjs + texture couleur ramenée à 1024 px JPEG (comme les 3 premiers personnages), quantification
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,meshopt,textureCompress} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
import sharp from 'sharp';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [src,dst]=process.argv.slice(2);
const doc=await io.read(src);
for(const m of doc.getRoot().listMaterials()){m.setNormalTexture(null);m.setMetallicRoughnessTexture(null);m.setOcclusionTexture(null);m.setEmissiveTexture(null);m.setMetallicFactor(0);m.setRoughnessFactor(1);}
for(const a of doc.getRoot().listAnimations())a.dispose();
await doc.transform(prune(),textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[1024,1024],quality:85}),meshopt({encoder:MeshoptEncoder,level:'medium'}));
await io.write(dst,doc);
