N=../../../v37/nha; f=$N/$1/$2.glb
{ node tach.mjs $f g4/$2.g.glb && node giam.mjs g4/$2.g.glb g4/$2.s.glb 4000 && python3 -I rebake_min.py g4/$2.g.glb g4/$2.s.glb g4/$2.r.glb 1024 && node ghep4.mjs $f g4/$2.r.glb moi/$2.glb; } > moi/$2.log 2>&1 || echo LOI $2; grep '→' moi/$2.log; ls -la $f moi/$2.glb | awk '{print $5}' | xargs
