import * as vscode from 'vscode';

type Sample = { at: number; cpuPercent: number; rssMb: number; heapMb: number; externalMb: number };
let panel: vscode.WebviewPanel | undefined;
let timer: NodeJS.Timeout | undefined;
let eco = false;
let previousCpu = process.cpuUsage();
let previousAt = Date.now();
const history: Sample[] = [];
const MAX_HISTORY = 120;

function sample(): Sample {
  const now = Date.now();
  const cpu = process.cpuUsage(previousCpu);
  const elapsed = Math.max(1, now - previousAt);
  previousCpu = process.cpuUsage();
  previousAt = now;
  const cpuPercent = Math.min(100, Math.max(0, ((cpu.user + cpu.system) / 1000 / elapsed) * 100));
  const mem = process.memoryUsage();
  const item = { at: now, cpuPercent, rssMb: mem.rss / 1048576, heapMb: mem.heapUsed / 1048576, externalMb: mem.external / 1048576 };
  history.push(item);
  if (history.length > MAX_HISTORY) history.shift();
  return item;
}

function startSampling() {
  if (timer) clearInterval(timer);
  const interval = vscode.workspace.getConfiguration('profiler').get<number>('sampleIntervalMs', 1500);
  timer = setInterval(() => {
    const item = sample();
    panel?.webview.postMessage({ type: 'sample', item, history, eco });
  }, eco ? Math.max(interval, 5000) : interval);
}

function renderPanel() {
  if (!panel) return;
  const interval = vscode.workspace.getConfiguration('profiler').get<number>('sampleIntervalMs', 1500);
  panel.webview.html = `<!doctype html><html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{color-scheme:dark;--bg:var(--vscode-editor-background);--fg:var(--vscode-foreground);--muted:var(--vscode-descriptionForeground);--line:var(--vscode-panel-border)}
*{box-sizing:border-box}body{margin:0;padding:24px;background:var(--bg);color:var(--fg);font:13px var(--vscode-font-family)}header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}h1{font-size:22px;margin:0 0 6px}.muted{color:var(--muted)}button{background:var(--vscode-button-background);color:var(--vscode-button-foreground);border:0;padding:8px 12px;border-radius:5px;cursor:pointer}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:24px 0}.card{border:1px solid var(--line);border-radius:9px;padding:16px}.value{font-size:28px;font-weight:650;margin:8px 0}.unit{font-size:12px;color:var(--muted)}canvas{width:100%;height:220px;border:1px solid var(--line);border-radius:8px}.notice{margin-top:18px;padding:12px;border-left:3px solid var(--vscode-textLink-foreground);background:var(--vscode-editor-inactiveSelectionBackground)}.bar{height:6px;background:var(--vscode-editorWidget-background);border-radius:8px;overflow:hidden}.bar span{display:block;height:100%;background:var(--vscode-charts-blue)}
</style></head><body>
<header><div><h1>Profiler</h1><div class="muted">Canlı Eklenti Ana Bilgisayarı izleme · ölçüm aralığı ${interval} ms</div></div><button id="eco">Tasarruf Modunu Aç</button></header>
<section class="cards">
<div class="card"><div class="muted">Eklenti Ana Bilgisayarı CPU kullanımı</div><div class="value" id="cpu">—</div><div class="bar"><span id="cpuBar" style="width:0"></span></div></div>
<div class="card"><div class="muted">Yerleşik bellek (RSS)</div><div class="value" id="rss">—</div><div class="unit">Yerel bellek ayırmaları dâhil</div></div>
<div class="card"><div class="muted">Kullanılan V8 yığını</div><div class="value" id="heap">—</div><div class="unit">JavaScript yığın kullanımı</div></div>
<div class="card"><div class="muted">Harici bellek</div><div class="value" id="external">—</div><div class="unit">Yerel / ArrayBuffer bellek ayırmaları</div></div>
</section>
<h2>Son ölçümler</h2><canvas id="chart" width="1000" height="260"></canvas>
<div class="notice"><b>Ölçüm kapsamı:</b> Bu değerler her eklentiyi ayrı ayrı değil, Profiler’ın çalıştığı Eklenti Ana Bilgisayarı sürecini ölçer. Süreç toplamlarından eklenti başına CPU/RAM kullanımı çıkarılamaz. Tasarruf Modu yalnızca Profiler’ın kendi ölçüm sıklığını azaltır; diğer eklentileri durdurmaz. RSS, sürecin fiziksel bellekte tuttuğu toplam alanı; V8 yığını ise JavaScript çalışma alanının kullanılan kısmını gösterir.</div>
<script>
const vscode=acquireVsCodeApi();let points=[];let eco=false;
const $=id=>document.getElementById(id);
function draw(){const c=$('chart'),ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--line')||'#444';ctx.fillStyle='#888';ctx.font='14px sans-serif';for(let i=0;i<5;i++){let y=20+i*(h-40)/4;ctx.beginPath();ctx.moveTo(40,y);ctx.lineTo(w-10,y);ctx.stroke();ctx.fillText((100-i*25)+'%',5,y+4)}const max=Math.max(100,...points.map(p=>p.cpuPercent));ctx.strokeStyle='#4ea1ff';ctx.lineWidth=3;ctx.beginPath();points.forEach((p,i)=>{let x=40+i*(w-55)/Math.max(1,points.length-1),y=h-20-(p.cpuPercent/max)*(h-40);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()}
function update(s){$('cpu').textContent=s.cpuPercent.toFixed(1)+'%';$('cpuBar').style.width=Math.min(100,s.cpuPercent)+'%';$('rss').textContent=s.rssMb.toFixed(1)+' MB';$('heap').textContent=s.heapMb.toFixed(1)+' MB';$('external').textContent=s.externalMb.toFixed(1)+' MB';}
window.addEventListener('message',e=>{const d=e.data;if(d.type==='sample'){points=d.history;update(d.item);eco=d.eco;$('eco').textContent=eco?'Tasarruf Modunu Kapat':'Tasarruf Modunu Aç';draw()}});
$('eco').addEventListener('click',()=>vscode.postMessage({type:'toggleEco'}));
vscode.postMessage({type:'ready'});
</script></body></html>`;
}

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(vscode.commands.registerCommand('profiler.openDashboard', () => {
    if (panel) { panel.reveal(); return; }
    panel = vscode.window.createWebviewPanel('profilerDashboard', 'Profiler', vscode.ViewColumn.Active, { enableScripts: true, retainContextWhenHidden: true });
    panel.onDidDispose(() => { panel = undefined; }, null, context.subscriptions);
    panel.webview.onDidReceiveMessage(async message => {
      if (message.type === 'ready') {
        const current = sample();
        panel?.webview.postMessage({ type: 'sample', item: current, history, eco });
      }
      if (message.type === 'toggleEco') {
        eco = !eco;
        await vscode.workspace.getConfiguration('profiler').update('ecoMode', eco, vscode.ConfigurationTarget.Global);
        startSampling();
        panel?.webview.postMessage({ type: 'sample', item: history[history.length - 1], history, eco });
      }
    }, null, context.subscriptions);
    renderPanel();
  }));
  context.subscriptions.push(vscode.commands.registerCommand('profiler.toggleEcoMode', async () => {
    eco = !eco;
    await vscode.workspace.getConfiguration('profiler').update('ecoMode', eco, vscode.ConfigurationTarget.Global);
    startSampling();
    vscode.window.showInformationMessage(`Profiler Tasarruf Modu ${eco ? 'etkinleştirildi' : 'devre dışı bırakıldı'}.`);
  }));
  eco = vscode.workspace.getConfiguration('profiler').get<boolean>('ecoMode', false);
  startSampling();
  context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(e => {
    if (e.affectsConfiguration('profiler.sampleIntervalMs')) startSampling();
  }));
  context.subscriptions.push({ dispose: () => { if (timer) clearInterval(timer); } });
}
export function deactivate() { if (timer) clearInterval(timer); }
