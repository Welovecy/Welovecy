"""Episode 2 final sound: the 13 lines at their times, the avenue and terrace, the bus, the phone tap, and the music
(low under the talk, dipping on each line, up for the end card), mastered to about -17 LUFS and joined to the picture.
Run from video/ after rendering e02-9x16:  python3 scripts/mix-siga.py"""
import subprocess, json
AT=[2.6,5.8,8.1,10.6,14.6,19.0,23.35,26.0,30.1,32.9,34.5,38.9,40.5]; END=43.4; DUR=48.66
A='public/audio/'; ins=[]; f=[]
for i,t in enumerate(AT):
    ins+=['-i',f'{A}siga/L{i+1:02d}.wav']; f.append(f'[{i}:a]adelay={int(t*1000)}:all=1[d{i}]')
f.append(''.join(f'[d{i}]' for i in range(13))+f'amix=inputs=13:normalize=0,apad=whole_dur={DUR}[dia]')
n=13
ins+=['-stream_loop','-1','-i',A+'ny/mix/town.wav','-stream_loop','-1','-i',A+'ny/mix/terrace.wav','-i',A+'ny/mix/bus.wav','-i',A+'ny/mix/tap1.wav','-i',A+'siga/music-corals.mp3']
f+=[f'[{n}:a]atrim=0:{END+0.6},volume=0.30,afade=t=in:d=0.7,afade=t=out:st={END-0.2}:d=0.8[town]',
    f'[{n+1}:a]atrim=0:{END+0.3},volume=0.20,afade=t=in:d=0.7,afade=t=out:st={END-0.4}:d=0.7[ter]',
    f'[{n+2}:a]volume=0.75,afade=t=in:d=0.3,afade=t=out:st=4.2:d=1.2,adelay=35900:all=1[bus]',
    f'[{n+3}:a]volume=0.5,adelay=19950:all=1[tap]',
    f"[{n+4}:a]atrim=0:{DUR},volume=-21dB,afade=t=in:d=1.2,volume='if(gt(t,{END}),1+1.9*min(1,(t-{END})/1.0),1)':eval=frame,afade=t=out:st={DUR-1.3}:d=1.3[mus0]",
    '[dia]asplit=2[dia1][key]','[mus0][key]sidechaincompress=threshold=0.02:ratio=3:attack=40:release=500:makeup=1[mus]',
    f'[dia1][town][ter][bus][tap][mus]amix=inputs=6:normalize=0,atrim=0:{DUR}[mix]']
subprocess.run(['ffmpeg','-v','error','-y']+ins+['-filter_complex',';'.join(f),'-map','[mix]','-ar','48000','out/siga-mix-raw.wav'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','out/siga-mix-raw.wav','-af','volume=9.2dB,alimiter=limit=0.7:level=disabled:attack=3:release=80','out/siga-mix.wav'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','out/e02-9x16.mp4','-i','out/siga-mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','out/Siga Siga - EP2 - final candidate.mp4'],check=True)
r=subprocess.run(['ffmpeg','-hide_banner','-i','out/Siga Siga - EP2 - final candidate.mp4','-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(r[r.rindex('{'):]); print('final', j['input_i'], 'LUFS, peak', j['input_tp'])
