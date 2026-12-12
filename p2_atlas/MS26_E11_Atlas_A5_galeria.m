%% MS26_E11_Atlas_A5_galeria.m · Atlas V0 · lámina A5
% Una serie de tiempo por cada región del Atlas (Grafo, N = 1e5, c = 0.05/día).
% Calidad Q(t) en azul, confianza T(t) en verde, umbral theta y q0 en gris.
clear; close all;
if ~exist('figs','dir'), mkdir('figs'); end
p0 = MS26_E11_parametros();
casos = [0.34 0.45 0.55 0.61];
tit = {'R1 · sin reindexar: el índice envejece y el equipo abandona', ...
       'R3 · diente de sierra lento: Q media < q_0, abandono', ...
       'R4 · diente de sierra rápido: Q media > q_0, adopción', ...
       'R6 · presupuesto saturado: una reindexación por día'};
figure('Position',[50 50 1100 700]);
for i = 1:4
    p = p0; p.theta = casos(i);
    S = MS26_E11_simular(p, 200, [0 0.5], 100);
    subplot(2,2,i); hold on;
    plot(S.t, S.Q, '-', 'Color', [0.20 0.40 0.75], 'LineWidth', 1.2);
    plot(S.t, S.T, '-', 'Color', [0.20 0.60 0.35], 'LineWidth', 2);
    plot([0 200], [p.theta p.theta], ':', 'Color', [0.4 0.4 0.4], 'LineWidth', 1.2);
    plot([0 200], [p.q0 p.q0], '--', 'Color', [0.4 0.4 0.4]);
    ylim([0 0.8]); xlim([0 200]); grid on; box on;
    title(sprintf('%s (\\theta = %.2f)', tit{i}, casos(i)), 'FontSize', 9);
    xlabel('Tiempo (días)');
    if i == 1, legend('Calidad Q','Confianza T','\theta','q_0','Location','east'); end
    fprintf('theta = %.2f: P = %.2f días, Qbar = %.3f, Tmean = %.3f\n', ...
            casos(i), S.P, S.Qbar, S.Tmean);
end
print('-dpng','-r200','figs/A5_galeria.png');
