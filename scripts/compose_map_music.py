#!/usr/bin/env python3
"""Original algorithmic BGM drafts; no external samples. Build a complete staged batch."""
from pathlib import Path
import argparse, hashlib, json, math, os, subprocess, tempfile, wave
import numpy as np
root=Path(__file__).resolve().parent.parent
# Region, map, title, bpm, tonic MIDI, pentatonic scale, authored 16-note theme,
# lead timbre, counter timbre, rhythmic character.
rows=[
('tokyo','base','车站晨光',104,60,[0,2,4,7,9],[0,2,4,5,4,2,1,-1,3,4,6,5,4,2,0,-1],'keys','flute','light'),
('tokyo','feature','浅草纸灯',92,62,[0,1,5,7,8],[4,3,1,0,2,3,4,-1,5,4,3,1,2,1,0,-1],'koto','bell','walking'),
('kyoto','base','茶屋微雨',78,57,[0,2,5,7,9],[0,2,3,-1,4,3,2,1,0,1,3,4,3,2,1,-1],'koto','flute','quiet'),
('kyoto','feature','花见小路',74,59,[0,1,5,7,8],[3,4,5,4,2,1,0,-1,1,2,3,-1,2,1,0,-1],'flute','koto','quiet'),
('osaka','base','商店街的步伐',112,60,[0,2,4,7,9],[0,0,3,4,5,4,2,-1,1,3,4,3,2,1,0,-1],'mallet','keys','lively'),
('osaka','feature','河畔招牌',108,62,[0,2,4,7,9],[4,5,6,4,3,4,2,-1,1,2,4,5,3,2,1,-1],'keys','mallet','lively'),
('nara','base','林间小径',82,55,[0,2,5,7,9],[2,0,2,3,4,-1,3,2,1,0,1,2,3,1,0,-1],'flute','koto','quiet'),
('nara','feature','鹿与树影',88,57,[0,2,4,7,9],[0,3,2,4,3,1,2,-1,4,3,2,1,3,2,0,-1],'mallet','flute','walking'),
('hiroshima','base','电车与河',84,55,[0,2,4,7,9],[0,1,3,2,4,-1,2,1,0,2,3,5,4,2,1,-1],'keys','flute','quiet'),
('hiroshima','feature','河畔静思',72,57,[0,2,5,7,9],[4,3,2,-1,1,2,0,-1,2,3,4,-1,3,1,0,-1],'flute','bell','quiet'),
('fukuoka','base','市场早安',100,60,[0,2,4,7,9],[2,3,5,4,2,1,0,-1,1,2,4,3,1,0,2,-1],'mallet','koto','walking'),
('fukuoka','feature','屋台灯火',96,57,[0,2,5,7,9],[0,3,4,3,2,0,1,-1,3,5,4,2,3,1,0,-1],'koto','keys','light'),
('sapporo','base','雪街缓行',80,62,[0,2,4,7,9],[5,4,2,3,4,-1,2,1,0,2,4,3,1,2,0,-1],'bell','keys','quiet'),
('sapporo','feature','公园雪光',76,60,[0,2,4,7,9],[0,2,4,6,5,3,4,-1,2,4,5,3,2,1,0,-1],'keys','bell','quiet'),
('okinawa','base','海风小镇',98,60,[0,4,5,7,11],[0,2,4,3,2,1,0,-1,2,4,5,4,3,1,0,-1],'koto','flute','walking'),
('okinawa','feature','首里石道',88,57,[0,4,5,7,11],[3,4,2,1,0,-1,2,3,4,5,4,2,1,2,0,-1],'koto','mallet','light')]
SR=24000

def tone(kind,midi,sec,rng):
 n=max(1,int(sec*SR));t=np.arange(n,dtype=np.float64)/SR;f=440*2**((midi-69)/12)
 if kind in ('koto','mallet','bell','keys'):
  decay={'koto':3.4,'mallet':4.5,'bell':2.2,'keys':2.5}[kind];env=(1-np.exp(-t*90))*np.exp(-t*decay/max(sec,.15));partials={'koto':[(1,1),(2,.32),(3,.15),(4,.07)],'mallet':[(1,1),(2.7,.20),(4.1,.07)],'bell':[(1,1),(2.01,.34),(3.9,.13)],'keys':[(1,1),(2,.25),(3,.10)]}[kind];v=sum(a*np.sin(2*np.pi*f*h*t)*np.exp(-t*.3*h) for h,a in partials)*env
 else:
  env=np.minimum(t/.09,1)*np.minimum(np.maximum((sec-t)/.18,0),1);phase=2*np.pi*f*t+0.22*np.sin(2*np.pi*5*t);v=(np.sin(phase)+.14*np.sin(phase*2)+.04*np.sin(phase*3)+rng.normal(0,.018,n))*env
 return v

def mix(out,t,signal,gain):
 start=max(0,int(t*SR));n=min(len(signal),len(out)-start)
 if n>0:out[start:start+n]+=signal[:n]*gain

def pitch(root,scale,d):return root+scale[d%len(scale)]+12*(d//len(scale))
def make(row,index):
 region,scene,title,bpm,tonic,scale,theme,lead,counter,rhythm=row;beat=60/bpm;duration=64*beat;n=int(duration*SR);out=np.zeros(n,dtype=np.float64);rng=np.random.default_rng(1000+index*71)
 for bar in range(16):
  chord=[0,3,2,1][(bar//2+index//4)%4];root_note=pitch(tonic-12,scale,chord)
  mix(out,bar*4*beat,tone('keys',root_note,beat*1.55,rng),.075)
  mix(out,(bar*4+2)*beat,tone('keys',root_note+7,beat*1.15,rng),.038)
  if bar%2==0:mix(out,(bar*4+.25)*beat,tone('bell',pitch(tonic,scale,chord),beat*2.1,rng),.025)
  for j in range(8):
   ix=(bar%2)*8+j;degree=theme[ix]
   if degree<0:continue
   variation=(1 if bar in (7,15) and j in (5,6) else 0);octave=(5 if bar in (8,9) and j%3==0 else 0)
   onset=(bar*4+j*.5)*beat;length=beat*(.48 if j%4!=2 else .78)
   mix(out,onset,tone(lead,pitch(tonic,scale,degree+variation+octave),length,rng),.145 if lead!='flute' else .105)
  if bar%2==1:
   for j,d in enumerate([2,4,3]):mix(out,(bar*4+1+j*.75)*beat,tone(counter,pitch(tonic,scale,d+(bar//4)%2),beat*.63,rng),.045)
  if rhythm!='quiet':
   for step in ([0,2] if rhythm=='walking' else [0,1.5,2.5,3.5] if rhythm=='lively' else [0,2.5]):
    nn=int(SR*.07);t=np.arange(nn)/SR;v=rng.normal(0,1,nn)*np.exp(-t*65);mix(out,(bar*4+step)*beat,v,.008)
 # Short silence-free ramps suppress discontinuities at compressed-file loop boundaries.
 ramp=min(int(.08*SR),len(out)//4);out[:ramp]*=np.linspace(0,1,ramp);out[-ramp:]*=np.linspace(1,0,ramp)
 peak=float(np.max(np.abs(out)));rms=float(np.sqrt(np.mean(out*out)));out*=min(.075/max(rms,1e-9),.80/max(peak,1e-9),4.0);return np.int16(np.clip(out,-1,1)*32767),duration

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--install',action='store_true');args=parser.parse_args()
 with tempfile.TemporaryDirectory(prefix='nihongo-map-music-') as tmp:
  stage=Path(tmp);manifest=[]
  for i,row in enumerate(rows):
   region,scene,title,bpm,*_=row;data,duration=make(row,i);wav=stage/'source.wav';out=stage/f'{region}-{scene}.mp3'
   with wave.open(str(wav),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(data.tobytes())
   subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','48k','-ar',str(SR),'-ac','1',str(out)],check=True)
   if out.stat().st_size<50000:raise RuntimeError('unexpectedly short output '+str(out))
   manifest.append({'region':region,'map':scene,'title':title,'bpm':bpm,'duration_seconds':round(duration,2),'file':out.name,'bytes':out.stat().st_size,'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'status':'original_algorithmic_draft_requires_listening_review'})
   print(f'{region}/{scene}: {title}, {duration:.1f}s, {out.stat().st_size//1024} KiB',flush=True)
  if len({x['sha256'] for x in manifest})!=16:raise RuntimeError('music files are not distinct')
  if args.install:
   target=root/'public/audio';target.mkdir(parents=True,exist_ok=True)
   for x in manifest:
    name=x['file'];temp=target/(name+'.tmp');temp.write_bytes((stage/name).read_bytes());os.replace(temp,target/name)
   (root/'src/map-music.json').write_text(json.dumps({'status':'original_algorithmic_draft_requires_listening_review','tracks':manifest},ensure_ascii=False,indent=2)+'\n')
   print('Installed 16 independent map BGM drafts.',flush=True)
if __name__=='__main__':main()
