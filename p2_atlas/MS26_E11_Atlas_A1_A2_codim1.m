%% MS26_E11_Atlas_A1_A2_codim1.m · Atlas V0 · láminas A1 y A2
% A1 (suave): confianza T frente a la calidad exigida por el equipo q0,
%             con theta fijo. Bifurcación transcrítica de adopción.
% A2 (no suave): T, período de reindexación y lambda frente al umbral theta,
%             el parámetro de la no suavidad. Equilibrio en el borde (BEB),
%             transcrítica y saturación del presupuesto.
% Ambos con barrido HACIA ADELANTE y HACIA ATRÁS continuando desde el último
% estado, simulación híbrida con eventos (ode45 + Events) y umbrales
% analíticos superpuestos. Datos sintéticos / supuestos.
clear; close all;
if ~exist('figs','dir'), mkdir('figs'); end
p0 = MS26_E11_parametros();            % Grafo, N = 1e5
tfin = 400; trec = 150;                % días: transitorio 250, registro 150
cAz = [0.20 0.40 0.75]; cRo = [0.80 0.25 0.20]; cGr = [0.45 0.45 0.45];

%% ---------- A1 · barrido en q0 (theta fijo) ----------
p = p0; p.theta = 0.55;
A = MS26_E11_analitica(p);
P_an = max(-log(1 - (1 - p.theta/p.Qs)/p.gamma)/p.c, p.tau);
Qbar_an = p.Qs*(1 - p.gamma*(1 - (1 - exp(-p.c*P_an))/(p.c*P_an)));  % q0 crítico
qv = linspace(0.52, 0.65, 53);   % con q0 < 0.48, a(Qbar-q0)/b > 1: T saldría del dominio [0,1]
R1 = MS26_E11_barrido(p, 'q0', qv, tfin, trec);
R1b = MS26_E11_barrido(p, 'q0', fliplr(qv), tfin, trec);

figure('Position',[50 50 1000 420]);
subplot(1,2,1); hold on;
plot(qv, [R1.Tmean], 'o', 'Color', cAz, 'MarkerFaceColor', cAz, 'MarkerSize', 4);
plot(fliplr(qv), [R1b.Tmean], 'x', 'Color', cRo, 'MarkerSize', 7);
qa = linspace(qv(1), Qbar_an, 100);
plot(qa, max(p.a*(Qbar_an - qa)/p.b, 0), '--', 'Color', cGr, 'LineWidth', 1.2);
yl = [0 0.8]; plot([Qbar_an Qbar_an], yl, 'k:', 'LineWidth', 1.5);
text(Qbar_an + 0.003, 0.72, sprintf('q_0 = Qbar = %.3f', Qbar_an));
ylim(yl); grid on; box on;
xlabel('Calidad mínima exigida por el equipo q_0'); ylabel('Confianza media T');
legend('ida','vuelta','aprox. promediada a(Qbar-q_0)/b','umbral analítico','Location','northeast');
title(sprintf('A1 · Transcrítica · %s, N = 10^5, \\theta = %.2f, c = %.2f/día', p.rep, p.theta, p.c));
subplot(1,2,2); hold on;
plot(qv, [R1.lambda], 'o', 'Color', cAz, 'MarkerFaceColor', cAz, 'MarkerSize', 4);
plot(qa, p.a*(qa - Qbar_an), '--', 'Color', cGr);              % rama T* (aprox.)
qb = linspace(Qbar_an, qv(end), 100);
plot(qb, p.a*(Qbar_an - qb), '-', 'Color', cGr);               % rama T = 0 (exacta)
plot([Qbar_an Qbar_an], [-0.4 0.05], 'k:', 'LineWidth', 1.5); plot(qv([1 end]), [0 0], 'k-');
grid on; box on; xlabel('q_0'); ylabel('\lambda transversal (1/día)');
title('Exponente de la dirección T: se anula en el umbral');
legend('numérico','analítico aprox. (adopción)','analítico exacto (abandono)','Location','south');
print('-dpng','-r200','figs/A1_codim1_suave_q0.png');

%% ---------- A2 · barrido en theta (parámetro no suave) ----------
p = p0; A = MS26_E11_analitica(p);
tv = linspace(0.30, 0.63, 67);
R2  = MS26_E11_barrido(p, 'theta', tv, tfin, trec);
R2b = MS26_E11_barrido(p, 'theta', fliplr(tv), tfin, trec);

% Curvas analíticas en theta
ta = linspace(tv(1), tv(end), 600);
x  = (1 - ta/p.Qs)/p.gamma;  L = -log(1 - min(max(x,1e-12),1-1e-12));
Pa = max(L/p.c, p.tau); Pa(x >= 1) = Inf;
Db = 1 - (1 - exp(-p.c*Pa))./(p.c*Pa); Db(x >= 1) = 1;
Qa = p.Qs*(1 - p.gamma*Db);
thP = A.thetaP(p.c);

figure('Position',[50 50 1000 760]);
subplot(2,2,1); hold on;
plot(tv, [R2.Tmean], 'o', 'Color', cAz, 'MarkerFaceColor', cAz, 'MarkerSize', 4);
plot(fliplr(tv), [R2b.Tmean], 'x', 'Color', cRo, 'MarkerSize', 7);
MS26_E11_marcas(A, thP, [0 0.8]); ylim([0 0.8]); grid on; box on; xlim([0.29 0.64]);
ylabel('Confianza media T'); title('Confianza del equipo');
legend('ida','vuelta','Location','northwest');
subplot(2,2,2); hold on;
semilogy(tv, [R2.P], 'o', 'Color', cAz, 'MarkerFaceColor', cAz, 'MarkerSize', 4);
semilogy(ta, Pa, '-', 'Color', cGr, 'LineWidth', 1.2);
set(gca,'YScale','log'); MS26_E11_marcas(A, thP, [0.5 300]); ylim([0.5 300]); xlim([0.29 0.64]); grid on; box on;
ylabel('Días entre reindexaciones'); title('Período: diverge como -ln en \theta_B');
legend('numérico (eventos)','analítico max(L/c, \tau)','Location','northeast');
subplot(2,2,3); hold on;
fill([tv fliplr(tv)], [[R2.Qmin] fliplr([R2.Qmax])], [0.85 0.88 0.95], 'EdgeColor', 'none');
plot(tv, [R2.Qbar], 'o', 'Color', cAz, 'MarkerFaceColor', cAz, 'MarkerSize', 4);
plot(ta, Qa, '-', 'Color', cGr, 'LineWidth', 1.2);
plot(tv([1 end]), [p.q0 p.q0], 'k--');
MS26_E11_marcas(A, thP, [0.3 0.65]); ylim([0.3 0.65]); xlim([0.29 0.64]); grid on; box on;
xlabel('Umbral de reindexación \theta'); ylabel('Calidad Q');
title('Calidad: banda min-max y media');
legend('banda del diente de sierra','media numérica','media analítica','q_0','Location','northwest');
subplot(2,2,4); hold on;
plot(tv, [R2.lambda], 'o', 'Color', cAz, 'MarkerFaceColor', cAz, 'MarkerSize', 4);
la = p.a*(Qa - p.q0); la(Qa > p.q0) = -la(Qa > p.q0);
plot(ta, la, '-', 'Color', cGr); plot(tv([1 end]), [0 0], 'k-');
MS26_E11_marcas(A, thP, [-0.4 0.05]); ylim([-0.4 0.05]); xlim([0.29 0.64]); grid on; box on;
xlabel('Umbral de reindexación \theta'); ylabel('\lambda transversal (1/día)');
title('Exponente: nunca positivo (sin caos)');
legend('numérico','analítico (aprox. en adopción)','Location','south');
print('-dpng','-r200','figs/A2_codim1_nosuave_theta.png');

%% ---------- Resumen y verificación ----------
Pn = [R2.P]; ok = isfinite(Pn) & isfinite(interp1(ta,Pa,tv));
errP = max(abs(Pn(ok) - interp1(ta,Pa,tv(ok)))./interp1(ta,Pa,tv(ok)));
histA1 = max(abs([R1.Tmean] - fliplr([R1b.Tmean])));
histA2 = max(abs([R2.Tmean] - fliplr([R2b.Tmean])));
fprintf('\n== A1/A2 · %s, N = %g ==\n', p.rep, p.N);
fprintf('Q* = %.4f  theta_B = %.4f  theta_T = %.4f  theta_P(c) = %.4f\n', p.Qs, A.thetaB, A.thetaT, thP);
fprintf('q0 crítico con theta = 0.55: %.4f\n', Qbar_an);
fprintf('Error relativo máx. período numérico vs analítico: %.2e\n', errP);
fprintf('Diferencia máx. ida/vuelta en T: A1 %.2e, A2 %.2e\n', histA1, histA2);
fprintf('Lambda máximo encontrado: A1 %.4f, A2 %.4f\n', max([R1.lambda]), max([R2.lambda]));
% umbral numérico: primer theta con adopción
i = find([R2.Tmean] > 0.05, 1); fprintf('Primer theta con adopción (numérico): %.4f\n', tv(i));
i = find([R1.Tmean] < 0.05, 1); fprintf('Primer q0 con abandono (numérico): %.4f\n', qv(i));
save('figs/A1_A2_datos.mat','qv','tv','R1','R1b','R2','R2b','A','p');
