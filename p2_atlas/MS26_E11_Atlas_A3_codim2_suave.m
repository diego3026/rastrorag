%% MS26_E11_Atlas_A3_codim2_suave.m · Atlas v1 · lámina A3 (codim 2 suave)
% Plano (q0, theta): calidad que exige el equipo frente al umbral de
% reindexación. La única bifurcación suave del modelo es la transcrítica de
% adopción (Floquet de T = 0 igual a 1), cuya curva analítica es
% Qbar(theta) = q0. Se superpone al mapa numérico de regímenes y se verifica
% x2: (1) curva analítica frente al cruce numérico de Qbar - q0 en la
% simulación; (2) paso dt frente a dt/2. Datos sintéticos / supuestos (c = 0,05).
clear; close all;
if ~exist('figs','dir'), mkdir('figs'); end
p = MS26_E11_parametros();             % Grafo, N = 1e5
nq = 60; nt = 80;
qv = linspace(0.50, 0.60, nq);
tv = linspace(0.38, 0.62, nt);
dt = 0.02; tfin = 600; trec = 250;

Dbar_x = @(x) 1 - x./(-log(1 - x));
thT = NaN(1,nq);                        % curva analítica theta_T(q0)
for i = 1:nq
    Dc = (1 - qv(i)/p.Qs)/p.gamma;
    if Dc > 0 && Dc < 1
        xT = fzero(@(x) Dbar_x(x) - Dc, [1e-9 1-1e-9]);
        thT(i) = p.Qs*(1 - p.gamma*xT);
    end
end

tic;
K = zeros(nt,nq); thN = NaN(1,nq); thN2 = NaN(1,nq);
for i = 1:nq
    q = p; q.q0 = qv(i);
    G = MS26_E11_rejilla(q, q.c*ones(nt,1), tv(:), dt, tfin, trec);
    K(:,i) = G.Tmean > 0.05;                          % adopción (1) o abandono (0)
    s = G.Qbar - q.q0; k = find(s(1:end-1) < 0 & s(2:end) >= 0, 1);
    if ~isempty(k), thN(i) = tv(k) - s(k)*(tv(k+1)-tv(k))/(s(k+1)-s(k)); end
end
tA = toc;
% prueba contra artefactos: paso a la mitad en 6 valores de q0
idx = round(linspace(5, nq-5, 6));
for i = idx
    q = p; q.q0 = qv(i);
    G = MS26_E11_rejilla(q, q.c*ones(nt,1), tv(:), dt/2, tfin, trec);
    s = G.Qbar - q.q0; k = find(s(1:end-1) < 0 & s(2:end) >= 0, 1);
    if ~isempty(k), thN2(i) = tv(k) - s(k)*(tv(k+1)-tv(k))/(s(k+1)-s(k)); end
end
ok = ~isnan(thN) & ~isnan(thT);
err = max(abs(thN(ok) - thT(ok)));
errdt = max(abs(thN2(idx) - thN(idx)));
fprintf('A3: malla %dx%d en %.1f s\n', nq, nt, tA);
fprintf('Verificación x2: max |theta_T numérico - analítico| = %.2e\n', err);
fprintf('Paso dt vs dt/2: max diferencia = %.2e\n', errdt);
fprintf('Nominal: q0 = %.2f -> theta_T = %.4f\n', p.q0, interp1(qv, thT, p.q0));

%% Figura A3
figure('Position',[50 50 760 520]);
image(qv, tv, ind2rgb(K + 1, [0.93 0.60 0.55; 0.35 0.70 0.45])); axis xy; hold on;
plot(qv, thT, 'k-', 'LineWidth', 2.2);
plot(qv(1:3:end), thN(1:3:end), 'wo', 'MarkerSize', 6, 'LineWidth', 1.5);
plot(p.q0, p.theta, 'kp', 'MarkerSize', 16, 'MarkerFaceColor', 'y');
xlabel('q_0: calidad mínima que exige el equipo');
ylabel('\theta: umbral de calidad que dispara la reindexación');
title(sprintf('A3 v1 · Codim 2 suave (q_0, \\theta) · c = %.2f/día · error x2 = %.1e', p.c, err));
legend({'\theta_T(q_0) analítica: Qbar = q_0', 'cruce numérico de Qbar - q_0', 'punto de operación'}, 'Location', 'northwest');
text(0.585, 0.40, 'abandono', 'FontWeight', 'bold');
text(0.56, 0.60, 'adopción', 'FontWeight', 'bold', 'Color', 'w');
print('-dpng', '-r150', 'figs/A3_codim2_suave_q0_theta.png');
% Lectura para quien decide: cuanto más exige el equipo (q0 mayor), más alto
% debe ser el umbral theta, es decir, más seguido hay que reindexar. Por
% encima de q0 = Q* no hay política que salve la adopción.
