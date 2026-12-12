%% MS26_E11_techo_calidad.m · submodelo estático del techo de calidad Q*
% (antes llamado Modelo v0). Da Q* y k* por representación y tamaño, que el
% Modelo Semilla dinámico usa como techo. Sus parámetros ajustados están
% copiados en MS26_E11_Qstar.m.
%
% Calidad y latencia de un asistente RAG sobre repositorios de código
% según la representación del código: texto, AST o grafo de conocimiento.
%
% Pregunta Faro v1: ¿Cómo cambia la calidad de las respuestas de un asistente
% RAG según su representación (texto, AST o grafo) y el número de fragmentos
% recuperados, y a partir de qué tamaño de repositorio deja de convenir la
% representación textual, para que los equipos de mantenimiento decidan qué
% representación indexar?
%
% IMPORTANTE: los datos de esta versión son SINTÉTICOS. Se generan con
% parámetros "verdaderos" conocidos para comprobar que el modelo y el
% procedimiento de ajuste funcionan antes de medir repositorios reales.
%
% Modelo
%   Información útil:  dU/dk = (Qmax_r(N) - U)/k_r ,  U(0) = 0
%   Calidad:           Q_r(k,N) = U(k) - lambda_r*k
%                      = Qmax_r(N)*(1 - exp(-k/k_r)) - lambda_r*k
%   Techo por tamaño:  Qmax_r(N) = a_r - b_r*log10(N/1000)
%   Latencia:          L_r(N) = L0_r + c_r*N^beta_r
%   Óptimo de contexto: k* = k_r*ln(Qmax_r/(lambda_r*k_r))
%
% k = fragmentos recuperados, N = tamaño del repositorio (fragmentos indexados)
% Corre en MATLAB base (sin toolboxes). También probado en GNU Octave.

clear; clc; close all;
rng(7);                                   % reproducible
if ~exist('figs','dir'), mkdir('figs'); end

reps = {'Texto','AST','Grafo'};
col  = [0.24 0.42 0.51; 0.18 0.56 0.43; 0.49 0.42 0.69];

%% 1. Parámetros "verdaderos" (solo para generar datos sintéticos)
%            a      b     k_r   lambda   L0    c       beta
P_true = [0.82  0.10   3.0   0.006    0.8   0.002   0.55;   % Texto
          0.80  0.06   4.0   0.005    1.0   0.003   0.50;   % AST
          0.76  0.03   5.0   0.004    1.4   0.020   0.35];  % Grafo

Qmax = @(a,b,N) a - b*log10(N/1000);
Qfun = @(p,k,N) Qmax(p(1),p(2),N).*(1 - exp(-k./p(3))) - p(4).*k;
Lfun = @(p,N) p(1) + p(2).*N.^p(3);

%% 2. Datos sintéticos: 12 repositorios, 10 niveles de k
N_repos = round(logspace(3,6,12));        % de 1.000 a 1.000.000 fragmentos
k_grid  = [1 2 3 4 6 8 12 16 24 32];
sigQ = 0.02;                              % ruido de medición de calidad
sigL = 0.08;                              % ruido relativo de latencia

nR = numel(N_repos); nK = numel(k_grid);
Qobs = zeros(nR,nK,3); Lobs = zeros(nR,3);
for r = 1:3
    for i = 1:nR
        Qobs(i,:,r) = Qfun(P_true(r,1:4),k_grid,N_repos(i)) + sigQ*randn(1,nK);
        Lobs(i,r)   = Lfun(P_true(r,5:7),N_repos(i))*(1 + sigL*randn);
    end
end
Qobs = min(max(Qobs,0),1);

idx_test  = [2 5 8 11];                   % repositorios que NO se usan para ajustar
idx_train = setdiff(1:nR,idx_test);

% Guardar los datos en CSV
fid = fopen('MS26_E11_datos_sinteticos.csv','w');
fprintf(fid,'repo,N,conjunto,representacion,k,calidad,latencia_s\n');
for i = 1:nR
    if any(idx_test==i), conj = 'prueba'; else, conj = 'ajuste'; end
    for r = 1:3
        for j = 1:nK
            fprintf(fid,'%d,%d,%s,%s,%d,%.4f,%.4f\n',i,N_repos(i),conj,reps{r}, ...
                k_grid(j),Qobs(i,j,r),Lobs(i,r));
        end
    end
end
fclose(fid);

%% 3. Verificación: ¿resolvemos bien la ecuación?
% Se integra dU/dk = (Qmax-U)/k_r con Euler (varios pasos) y con ode45,
% y se compara con la solución analítica.
pv = P_true(1,:); Nv = 1e4; Qm = Qmax(pv(1),pv(2),Nv);
f  = @(k,U) (Qm - U)/pv(3);
kf = 32; U_an = @(k) Qm*(1 - exp(-k/pv(3)));
hs = [1 0.5 0.25 0.125 0.0625]; errE = zeros(size(hs));
for s = 1:numel(hs)
    h = hs(s); kk = 0:h:kf; U = zeros(size(kk));
    for n = 1:numel(kk)-1
        U(n+1) = U(n) + h*f(kk(n),U(n));
    end
    errE(s) = max(abs(U - U_an(kk)));
end
[k45,U45] = ode45(f,[0 kf],0,odeset('RelTol',1e-8,'AbsTol',1e-10));
err45 = max(abs(U45 - U_an(k45)));
ordenE = polyfit(log(hs),log(errE),1);

figure('Position',[100 100 900 360]);
subplot(1,2,1);
plot(k45,U45 - pv(4)*k45,'-','Color',col(1,:),'LineWidth',2); hold on;
kk = 0:2:kf; U = zeros(size(kk));
for n = 1:numel(kk)-1, U(n+1) = U(n) + 2*f(kk(n),U(n)); end
plot(kk,U - pv(4)*kk,'o--','Color',[0.5 0.5 0.5]);
xlabel('Fragmentos recuperados k'); ylabel('Calidad Q');
legend('ode45','Euler h = 2','Location','southeast'); grid on;
title('Verificación: Texto, N = 10^4');
subplot(1,2,2);
loglog(hs,errE,'o-','Color',col(1,:),'LineWidth',2); grid on;
xlabel('Paso h'); ylabel('Error máximo vs. analítica');
title(sprintf('Euler: orden %.2f · ode45: %.1e',ordenE(1),err45));
print('-dpng','-r150','figs/techo_fig1_verificacion.png');

%% 4. Calibración con los 8 repositorios de ajuste (fminsearch)
opts = optimset('MaxFunEvals',2e4,'MaxIter',2e4,'TolX',1e-9,'TolFun',1e-12);
P_fit = zeros(3,7);
for r = 1:3
    Qtr = Qobs(idx_train,:,r); [KK,NN] = meshgrid(k_grid,N_repos(idx_train));
    % lambda se ajusta en milésimas para equilibrar escalas
    sse = @(q) sum(sum((Qfun([q(1) q(2) abs(q(3)) q(4)/1000],KK,NN) - Qtr).^2));
    q = fminsearch(sse,[0.7 0.05 3 5],opts);
    q = fminsearch(sse,q,opts);           % reinicio para afinar
    P_fit(r,1:4) = [q(1) q(2) abs(q(3)) q(4)/1000];

    Ltr = Lobs(idx_train,r); Ntr = N_repos(idx_train)';
    sseL = @(w) sum((log(Lfun([abs(w(1)) 10^w(2) w(3)],Ntr)) - log(Ltr)).^2);
    w = fminsearch(sseL,[1 -2.5 0.5],opts);
    w = fminsearch(sseL,w,opts);
    P_fit(r,5:7) = [abs(w(1)) 10^w(2) w(3)];
end

%% 5. Validación con los 4 repositorios que el modelo no conoce
rmse = @(x) sqrt(mean(x(:).^2));
RMSE = zeros(3,2); MAPE_L = zeros(3,1);
for r = 1:3
    for c = 1:2
        if c == 1, id = idx_train; else, id = idx_test; end
        [KK,NN] = meshgrid(k_grid,N_repos(id));
        RMSE(r,c) = rmse(Qfun(P_fit(r,1:4),KK,NN) - Qobs(id,:,r));
    end
    Lp = Lfun(P_fit(r,5:7),N_repos(idx_test))';
    MAPE_L(r) = 100*mean(abs(Lp - Lobs(idx_test,r))./Lobs(idx_test,r));
end

% Prueba de decisión: ¿el modelo elige la misma representación que los datos?
k_fino = linspace(0.5,40,400);
acierto = 0;
fprintf('\nDecisión en repositorios de prueba (mejor calidad alcanzable):\n');
for i = idx_test
    Qbest_obs = squeeze(max(Qobs(i,:,:),[],2));
    Qbest_mod = zeros(3,1);
    for r = 1:3, Qbest_mod(r) = max(Qfun(P_fit(r,1:4),k_fino,N_repos(i))); end
    [~,ro] = max(Qbest_obs); [~,rm] = max(Qbest_mod);
    acierto = acierto + (ro == rm);
    fprintf('  N = %8d  datos: %-6s modelo: %-6s\n',N_repos(i),reps{ro},reps{rm});
end

%% 6. Resultados para la decisión
% Óptimo de contexto y frontera entre representaciones
N_fino = logspace(3,6,600);
Qstar = zeros(3,numel(N_fino)); kstar = zeros(3,numel(N_fino));
for r = 1:3
    p = P_fit(r,:);
    for n = 1:numel(N_fino)
        Qm_n = Qmax(p(1),p(2),N_fino(n));
        kstar(r,n) = p(3)*log(Qm_n/(p(4)*p(3)));
        Qstar(r,n) = Qfun(p(1:4),kstar(r,n),N_fino(n));
    end
end
[~,mejor] = max(Qstar,[],1);
cambios = find(diff(mejor) ~= 0);
fprintf('\nFronteras (modelo ajustado):\n');
for c = cambios
    fprintf('  Cerca de N = %8.0f pasa de %s a %s\n',N_fino(c+1),reps{mejor(c)},reps{mejor(c+1)});
end
% Fronteras con los parámetros verdaderos (comprobación de recuperación)
Qstar_t = zeros(3,numel(N_fino));
for r = 1:3
    p = P_true(r,:);
    for n = 1:numel(N_fino)
        Qm_n = Qmax(p(1),p(2),N_fino(n));
        Qstar_t(r,n) = Qfun(p(1:4),p(3)*log(Qm_n/(p(4)*p(3))),N_fino(n));
    end
end
[~,mejor_t] = max(Qstar_t,[],1);
fprintf('Fronteras (parámetros verdaderos):\n');
for c = find(diff(mejor_t) ~= 0)
    fprintf('  Cerca de N = %8.0f pasa de %s a %s\n',N_fino(c+1),reps{mejor_t(c)},reps{mejor_t(c+1)});
end

%% 7. Figuras
% Calidad vs k en un repositorio de prueba
i = idx_test(2);
figure('Position',[100 100 640 420]); hold on;
for r = 1:3
    plot(k_grid,Qobs(i,:,r),'o','Color',col(r,:),'MarkerFaceColor',col(r,:));
    plot(k_fino,Qfun(P_fit(r,1:4),k_fino,N_repos(i)),'-','Color',col(r,:),'LineWidth',2);
    ks = P_fit(r,3)*log(Qmax(P_fit(r,1),P_fit(r,2),N_repos(i))/(P_fit(r,4)*P_fit(r,3)));
    plot(ks,Qfun(P_fit(r,1:4),ks,N_repos(i)),'kp','MarkerSize',12,'MarkerFaceColor','y');
end
xlabel('Fragmentos recuperados k'); ylabel('Calidad Q');
title(sprintf('Repositorio de prueba, N = %d (puntos: datos · línea: modelo · estrella: k*)',N_repos(i)));
legend({'Texto datos','Texto modelo','','AST datos','AST modelo','','Grafo datos','Grafo modelo',''}, ...
    'Location','southeast'); grid on;
print('-dpng','-r150','figs/techo_fig2_calidad_vs_k.png');

% Mejor calidad alcanzable y k* vs tamaño del repositorio
figure('Position',[100 100 900 380]);
subplot(1,2,1); hold on;
for r = 1:3, semilogx(N_fino,Qstar(r,:),'-','Color',col(r,:),'LineWidth',2); end
set(gca,'XScale','log'); grid on;
for c = cambios, xline_ = N_fino(c+1); plot([xline_ xline_],ylim,'k:'); end
xlabel('Tamaño del repositorio N'); ylabel('Calidad en k*');
legend(reps,'Location','southwest'); title('Frontera entre representaciones');
subplot(1,2,2); hold on;
for r = 1:3, semilogx(N_fino,kstar(r,:),'-','Color',col(r,:),'LineWidth',2); end
set(gca,'XScale','log'); grid on;
xlabel('Tamaño del repositorio N'); ylabel('k* (fragmentos)');
legend(reps,'Location','northeast'); title('Óptimo de contexto');
print('-dpng','-r150','figs/techo_fig3_frontera.png');

% Latencia vs tamaño
figure('Position',[100 100 640 420]);
for r = 1:3
    loglog(N_repos(idx_train),Lobs(idx_train,r),'o','Color',col(r,:),'MarkerFaceColor',col(r,:)); hold on;
    loglog(N_repos(idx_test),Lobs(idx_test,r),'s','Color',col(r,:),'MarkerSize',9,'LineWidth',1.5);
    loglog(N_fino,Lfun(P_fit(r,5:7),N_fino),'-','Color',col(r,:),'LineWidth',2);
end
grid on; xlabel('Tamaño del repositorio N'); ylabel('Latencia (s)');
title('Latencia: ajuste (círculos) y prueba (cuadros)');
legend({'Texto','','','AST','','','Grafo','',''},'Location','northwest');
print('-dpng','-r150','figs/techo_fig4_latencia.png');

% Validación: predicho vs observado en repositorios de prueba
figure('Position',[100 100 520 480]); hold on;
for r = 1:3
    [KK,NN] = meshgrid(k_grid,N_repos(idx_test));
    Qp = Qfun(P_fit(r,1:4),KK,NN); Qo = Qobs(idx_test,:,r);
    plot(Qo(:),Qp(:),'o','Color',col(r,:),'MarkerFaceColor',col(r,:));
end
plot([0 1],[0 1],'k--'); axis([0 0.8 0 0.8]); axis square; grid on;
xlabel('Calidad observada'); ylabel('Calidad predicha');
legend([reps {'1:1'}],'Location','southeast');
title('Validación en 4 repositorios no usados');
print('-dpng','-r150','figs/techo_fig5_validacion.png');

%% 8. Resumen en consola
fprintf('\nVerificación: Euler orden %.2f; error ode45 %.2e\n',ordenE(1),err45);
fprintf('\nParámetros verdaderos vs ajustados\n');
nombres = {'a','b','k_r','lambda','L0','c','beta'};
for r = 1:3
    fprintf('%s\n',reps{r});
    for j = 1:7
        fprintf('  %-7s verdadero %9.4f  ajustado %9.4f\n',nombres{j},P_true(r,j),P_fit(r,j));
    end
end
fprintf('\nRMSE de calidad (ajuste / prueba) y error de latencia en prueba\n');
for r = 1:3
    fprintf('  %-6s %.4f / %.4f   MAPE latencia %.1f %%\n',reps{r},RMSE(r,1),RMSE(r,2),MAPE_L(r));
end
fprintf('\nAcierto de decisión en prueba: %d de %d repositorios\n',acierto,numel(idx_test));
save('MS26_E11_resultados_v0.mat','P_true','P_fit','RMSE','MAPE_L','N_repos','k_grid','Qobs','Lobs');
