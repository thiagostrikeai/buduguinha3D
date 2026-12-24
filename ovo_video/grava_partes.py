import subprocess,os,sys,json
D='/home/claude/partes';os.makedirs(D,exist_ok=True);N=1488;S=93
for a in range(0,N,S):
    b=min(N,a+S);f=f'{D}/p{a:05d}.mp4'
    try: fd=os.open(f+'.lock',os.O_CREAT|os.O_EXCL)
    except FileExistsError: continue
    r=subprocess.run(['node','grava.mjs','../ovo_video','--de',f'{a/30:.5f}','--ate',f'{b/30:.5f}','--saida',f],cwd='/home/claude/b3d/scripts',capture_output=True,text=True)
    n=subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip()
    open(D+'/log','a').write(f'{a} {b-a} {n} {r.returncode} {r.stderr[-200:]}\n')
