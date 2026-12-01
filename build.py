import re,sys,pathlib
R=pathlib.Path(__file__).parent
def js(p): return (R/p).read_text(encoding='utf8').replace('</script','<\\/script')
html=(R/'src/index.html').read_text(encoding='utf8')
parts={'SUPABASE':'node_modules/@supabase/supabase-js/dist/umd/supabase.js','QR':'node_modules/qrcode-generator/dist/qrcode.js','DSP':'src/dsp.js','APP':'src/app.js'}
for k,p in parts.items():
    html=html.replace('/*__%s__*/'%k, js(p))
out=R/'dist'; out.mkdir(exist_ok=True)
(out/'index.html').write_text(html,encoding='utf8')
print('dist/index.html', len(html)//1024,'KB')
