# Nhờ Codex (skill imagegen) vẽ nền và cảnh mở chuyên mục. Không giao ảnh người thật. python ve-codex.py [mã...]
import subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
D='D:/_tre-lang-tam/ve'; R='D:/_tre-lang-tam/bia-thamchieu.jpg'; M='D:/Mascot/'; O=D+'/tho/'
NO=" No text, no letters, no numbers, no logos, no flags, no maps, no drums, no watermark. Ultra-detailed premium cinematic 3D render, highest resolution available."
ST="The attached image is the magazine cover: match its art direction exactly (saturated royal blue #0a3fe0 flowing into emerald green on the right, cyan neon light, thin glowing circuit lines, glossy glass, depth haze). "
TRE="Signature motif: tall BAMBOO stalks made of translucent glass and light, each node (joint) a glowing cyan ring, thin circuit traces running inside like sap, a few slender luminous leaves. "
MC="Any robot must stay faithful to the attached mascot reference (face, visor, proportions, white-black robotic parts, cyan lights). "
J={
'nen-ngang':([],ST+"Repaint ONLY the environment of this cover as a clean empty background plate, landscape 1536x1024: remove every person, robot, building disc, chart panel, label, title and all text. Keep: royal-blue-to-emerald gradient sky with very fine vertical light lines, the large thin glowing elliptical halo rings high in the air, a distant holographic skyline of slim luminous towers along the horizon at 45 percent height, a dark blue glossy grid floor with faint perspective lines. Left third calm and dark enough for a headline. "+NO),
'nen-doc':([],ST+"Repaint ONLY the environment of this cover as a clean empty background plate, portrait 1024x1536: remove every person, robot, building disc, chart panel, label, title and all text. Keep: royal-blue-to-emerald gradient sky with very fine vertical light lines, thin glowing elliptical halo rings, a distant holographic skyline at 48 percent height, dark blue glossy grid floor. Upper 40 percent calm for a masthead. "+NO),
'cm-dinhhuong':(['AVA.png'],ST+TRE+MC+"Landscape 1536x1024 scene: a grove of these light-bamboo stalks rising like launch towers on the right half, the winged AVA robot flying upward between them along a rising ribbon of light toward a bright compass-like halo; low camera looking up, strong sense of speed and ascent. AVA has exactly two arms and two wings, both hands are complete five-finger robot hands, one hand points forward to the light; no disc or ball at the end of an arm. Left half dark calm royal blue for text."+NO),
'cm-dauan':([],ST+TRE+"Landscape 1536x1024 scene: on the right half a crystal trophy-like column built from stacked glowing bamboo nodes stands on a round glass podium, golden sparks and fine circuit rings around it, reflections on glossy floor. Left half dark calm royal blue for text."+NO),
'cm-tiengvong':(['CSKH.png'],ST+TRE+MC+"Landscape 1536x1024 scene: on the right half concentric sound waves of cyan light spread out through a light-bamboo grove from a glowing core, linking small glass holographic miniatures of a school, a hospital, a town hall and an office; the headset robot stands small beside the core, listening. Left half dark calm royal blue for text."+NO),
'cm-kysu':([],ST+TRE+"Landscape 1536x1024 scene: on the right half an open glass book of light lies on a podium, from its pages grow light-bamboo stalks, a warm amber flame glows at the heart, pages turning into particles. Royal blue with warm orange accents. Left half dark calm for text."+NO),
'cm-vanhoa':(['AVA.png'],ST+TRE+MC+"Landscape 1536x1024 scene: the AVA robot kite-surfing on a huge wave made of flowing blue light ribbons on the right half, orange kite in the sky, warm orange sunrise mixing into royal blue, bamboo-node light rings as gates. Joyful energetic. Left half calmer for text."+NO),
'tre':([],ST+TRE+"A single row of five vertical light-bamboo stalks of different heights, full height visible, straight front view, evenly spaced, on perfectly flat pure black #000000 background, no floor, no glow haze beyond a tight rim. Portrait 1024x1536."+NO),
}
def ve(k):
    ref,p=J[k]; out=O+k+'.png'
    if os.path.exists(out): return k,'da co'
    pr="Do not call other agents. Use the built-in image generation tool (imagegen skill) to produce exactly ONE image, then save (copy) the PNG file to "+out+" and stop. Do not edit it with code. Prompt:\n"+p
    a=['codex.cmd','exec','--skip-git-repo-check','-s','workspace-write','-C',D,'-i',R]
    for r in ref: a+=['-i',M+r]
    try: r=subprocess.run(a+['-'],input=pr.encode(),capture_output=True,timeout=900)
    except subprocess.TimeoutExpired: return k,'qua gio'
    return k,os.path.exists(out) or (r.stdout+r.stderr)[-400:].decode('utf8','replace')
if __name__=='__main__':
    with ThreadPoolExecutor(5) as ex:
        for r in ex.map(ve,sys.argv[1:] or list(J)): print(r,flush=True)
