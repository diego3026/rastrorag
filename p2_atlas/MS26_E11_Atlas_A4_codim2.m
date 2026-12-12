%% MS26_E11_Atlas_A4_codim2.m · Atlas V0 · lámina A4 (codim 2 no suave)
% Plano (c, theta): tasa de cambio del código frente al umbral de reindexación
% (el parámetro de la no suavidad). Cada punto se clasifica por régimen y se
% calcula el exponente transversal lambda. Se superponen las curvas
% analíticas y el punto de codim 2. Incluye tres pruebas contra artefactos
% numéricos: paso a la mitad, transitorio doble y comparación con la
% simulación con eventos de la lámina A2. Datos sintéticos / supuestos.
clear; close all;
if ~exist('figs','dir'), mkdir('figs'); end
p = MS26_E11_parametros();             % Grafo, N = 1e5
A = MS26_E11_analitica(p);
nc = 100; nt = 100;
cv = logspace(log10(0.01), log10(3), nc);
tv = linspace(0.30, 0.64, nt);
[CC, TT] = meshgrid(cv, tv);
dt = 0.02; tfin = 800; trec = 300;

tic; G = MS26_E11_rejilla(p, CC, TT, dt, tfin, trec); tG = toc;
K = reshape(G.clase, nt, nc); Lm = reshape(G.lambda, nt, nc);
fprintf('Malla %dx%d en %.1f s\n', nc, nt, tG);

%% Figura A4
nombres = {'sin reindexar · abandono','sin reindexar · adopción', ...
           'diente de sierra · abandono','diente de sierra · adopción', ...
           'presupuesto saturado · abandono','presupuesto saturado · adopción'};
cmap = [0.62 0.62 0.62; 0.75 0.85 0.65; 0.93 0.60 0.55; 0.35 0.70 0.45; ...
        0.85 0.45 0.65; 0.30 0.50 0.80];
lc = log10(cv);
cc = linspace(log10(0.01), log10(3), 400); cl = 10.^cc;
figure('Position',[50 50 1150 480]);
subplot(1,2,1);
image(lc, tv, ind2rgb(K, cmap)); axis xy; hold on;
plot(cc, A.thetaB*ones(size(cc)), 'k:', 'LineWidth', 2);
plot(cc, A.thetaP(cl), 'k-.', 'LineWidth', 2);
m = cl <= A.cCod2;
plot(cc(m), A.thetaT*ones(1,nnz(m)), 'k--', 'LineWidth', 2);
plot(log10([A.cT A.cT]), [A.thetaT tv(end)], 'k--', 'LineWidth', 2);
plot(log10(A.cCod2), A.thetaT, 'kp', 'MarkerSize', 16, 'MarkerFaceColor', 'y');
plot(log10([p.c p.c]), tv([1 end]), 'w-', 'LineWidth', 1);
set(gca,'XTick',log10([0.01 0.03 0.1 0.3 1 3]),'XTickLabel',{'0.01','0.03','0.1','0.3','1','3'});
xlabel('Tasa de cambio del código c (1/día)'); ylabel('Umbral de reindexación \theta');
title('A4 · Regímenes en (c, \theta) · Grafo, N = 10^5');
% leyenda manual con parches
for k = 1:6
    h(k) = plot(NaN, NaN, 's', 'MarkerSize', 10, 'MarkerFaceColor', cmap(k,:), ...
                'MarkerEdgeColor', 'k'); %#ok<SAGROW>
end
legend(h, nombres, 'Location', 'southoutside');
subplot(1,2,2);
imagesc(lc, tv, Lm); axis xy; hold on; colorbar;
lmax = max(abs(Lm(:))); caxis([-lmax lmax]);
n2 = 128; u = linspace(0,1,n2/2)';
colormap(gca, [[u u ones(n2/2,1)]; [ones(n2/2,1) flipud(u) flipud(u)]]);
plot(cc, A.thetaB*ones(size(cc)), 'k:', 'LineWidth', 2);
plot(cc, A.thetaP(cl), 'k-.', 'LineWidth', 2);
plot(cc(m), A.thetaT*ones(1,nnz(m)), 'k--', 'LineWidth', 2);
plot(log10([A.cT A.cT]), [A.thetaT tv(end)], 'k--', 'LineWidth', 2);
plot(log10(A.cCod2), A.thetaT, 'kp', 'MarkerSize', 16, 'MarkerFaceColor', 'y');
set(gca,'XTick',log10([0.01 0.03 0.1 0.3 1 3]),'XTickLabel',{'0.01','0.03','0.1','0.3','1','3'});
xlabel('Tasa de cambio del código c (1/día)'); ylabel('\theta');
title('\lambda transversal (1/día): máximo cerca de 0 en la transcrítica');
print('-dpng','-r200','figs/A4_codim2_c_theta.png');

%% Concordancia con las curvas analíticas
Ka = zeros(size(K));
for i = 1:nt
    for j = 1:nc
        th = tv(i); c = cv(j);
        if th <= A.thetaB, Ka(i,j) = 1;
        elseif th >= A.thetaP(c), Ka(i,j) = 5 + (c < A.cT);
        else, Ka(i,j) = 3 + (th > A.thetaT);
        end
    end
end
acuerdo = mean(K(:) == Ka(:));
fprintf('Coincidencia régimen numérico vs. analítico: %.1f %%\n', 100*acuerdo);

%% Pruebas contra artefactos (malla 40 x 40)
cv2 = logspace(log10(0.01), log10(3), 40); tv2 = linspace(0.30, 0.64, 40);
[C2, T2] = meshgrid(cv2, tv2);
Gb = MS26_E11_rejilla(p, C2, T2, dt, tfin, trec);
Gh = MS26_E11_rejilla(p, C2, T2, dt/2, tfin, trec);       % (1) paso a la mitad
Gl = MS26_E11_rejilla(p, C2, T2, dt, 2*tfin, trec);       % (3) transitorio doble
fprintf('Prueba paso dt/2: %.1f %% de puntos con el mismo régimen\n', 100*mean(Gb.clase == Gh.clase));
fprintf('Prueba transitorio x2: %.1f %% de puntos con el mismo régimen\n', 100*mean(Gb.clase == Gl.clase));
% (2) paso fijo frente a eventos, en el corte c = 0.05 de la lámina A2
if exist('figs/A1_A2_datos.mat','file')
    E = load('figs/A1_A2_datos.mat');
    Gs = MS26_E11_rejilla(p, p.c*ones(size(E.tv)), E.tv, dt, tfin, trec);
    dT = max(abs(Gs.Tmean(:)' - [E.R2.Tmean]));
    fprintf('Paso fijo vs eventos (c = 0.05): diferencia máx. en T medio = %.3f\n', dT);
end
fprintf('Dominio físico: D y T en [0,1]: Tmin = %.2e, Tmax = %.3f\n', min(G.Tmin), max(G.Tmax));
fprintf('lambda máximo en el plano: %.4f\n', max(Lm(:)));
fprintf('Punto codim 2: c* = %.3f /día, theta* = %.4f\n', A.cCod2, A.thetaT);
save('figs/A4_datos.mat','cv','tv','K','Lm','Ka','A','p');
