// Genera capacitor.config.json. Si site-url.txt tiene un enlace, la app carga esa pagina
// (se actualiza sola). Si no existe o esta vacio, la app lleva todo dentro del APK.
const fs = require('fs');
const url = fs.existsSync('site-url.txt') ? fs.readFileSync('site-url.txt', 'utf8').trim() : '';
const cfg = {
  appId: 'com.rinconcito.app',
  appName: 'Nuestro rinconcito',
  webDir: 'www',
  server: { androidScheme: 'https' },
  android: { backgroundColor: '#FFEAF3' }
};
if (url) {
  if (!/^https:\/\//.test(url)) { console.error('site-url.txt debe empezar con https://'); process.exit(1); }
  cfg.server.url = url;
}
fs.writeFileSync('capacitor.config.json', JSON.stringify(cfg, null, 2));
console.log(url ? 'Modo remoto: ' + url : 'Modo todo-dentro-del-APK');
