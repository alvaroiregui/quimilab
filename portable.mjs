import {readFileSync as read, writeFileSync} from 'node:fs';
const txt=name=>read(new URL(name,import.meta.url),'utf8');
const data=(name,type)=>'data:'+type+';base64,'+read(new URL(name,import.meta.url)).toString('base64');
const css=txt('game.css').replace('nunito.ttf',data('nunito.ttf','font/ttf'));
const html=txt('index.html').replace(/\?v=\d+(?=")/g,'')
 .replaceAll('icon.svg',data('icon.svg','image/svg+xml')).replace('<link rel="stylesheet" href="game.css">',()=>'<style>/*'+txt('OFL.txt')+'*/\n'+css+'</style>').replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,name)=>'<script>\n'+txt(name).replace(/<a class="link offline"[^>]+>[^<]+<\/a>/g,'')+'\n</script>');
writeFileSync(new URL('QuimiLab.html',import.meta.url),html)
