import json, numpy as np, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
R=json.load(open('resultados_c.json'))
repos=['requests','flask','fastapi','commons-lang','django']; cols=['#2A7DB8','#B5801E','#7C6BB0']
fig,ax=plt.subplots(1,5,figsize=(16,3.6),sharey=True)
d=np.arange(181)
for i,r in enumerate(repos):
    for j,x in enumerate([y for y in R if y['repo']==r]):
        ax[i].step(d,x['curva'],where='post',color=cols[j],lw=1.6,label=f"t0 = {x['t0']}")
        ax[i].plot(d,1-np.exp(-x['c']*d),'--',color=cols[j],lw=1)
    n=[y for y in R if y['repo']==r][0]
    ax[i].set_title(f"{r} ({n['lenguaje']}, {n['archivos']} archivos)",fontsize=10); ax[i].set_xlabel('Días desde que se congeló el índice'); ax[i].grid(alpha=.3)
ax[0].set_ylabel('Desfase D (fracción de archivos cambiados)'); ax[0].legend(fontsize=8,loc='upper left')
fig.suptitle('Desfase medido en 5 repositorios públicos (escalones) y ajuste D = 1 − e^(−cΔ) (discontinua)',fontsize=11)
fig.tight_layout(); fig.savefig('MS26_E11_medicion_c.png',dpi=200)
cs=np.array([x['c'] for x in R]); print('c mediana %.4f  P25 %.4f  P75 %.4f  min %.4f max %.4f'%(np.median(cs),*np.percentile(cs,[25,75]),cs.min(),cs.max()))
import csv
with open('MS26_E11_medicion_c.csv','w',newline='') as f:
    w=csv.writer(f); w.writerow(['repo','lenguaje','t0','commit','archivos','D7','D30','D90','D180','c_por_dia','rmse','Dinf','k','rmse_Dinf'])
    for x in R: w.writerow([x['repo'],x['lenguaje'],x['t0'],x['commit'],x['archivos']]+['%.4f'%x[k] for k in ['D7','D30','D90','D180','c','rmse1','Dinf','k','rmse2']])
