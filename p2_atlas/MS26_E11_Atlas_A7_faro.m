%% MS26_E11_Atlas_A7_faro.m · Atlas V0 · lámina A7 (lectura faro)
% Para cada representación y tamaño de repositorio: techo de calidad Q*,
% umbral crítico theta_T y días máximos entre reindexaciones para que el
% equipo siga usando el asistente (c = 0.05/día, q0 = 0.55). Todo analítico
% (MS26_E11_analitica) y verificado numéricamente en A2 y A4 para Grafo, N = 1e5.
clear;
reps = {'Texto','AST','Grafo'}; Ns = [1e4 1e5 1e6];
fid = fopen('figs/A7_tabla_faro.csv','w');
fprintf(fid,'representacion,N,Qstar,kstar,theta_B,theta_T,dias_max_entre_reindexaciones,lectura\n');
fprintf('\n%-6s %8s %7s %6s %8s %8s %10s  %s\n','Rep','N','Q*','k*','thetaB','thetaT','Pmax(d)','lectura');
for i = 1:numel(reps)
    for N = Ns
        p = MS26_E11_parametros(reps{i}, N);
        [~, ks] = MS26_E11_Qstar(reps{i}, N);
        A = MS26_E11_analitica(p);
        switch A.caso
            case 'nunca',   lec = 'no alcanza q0 ni con el índice al día';
            case 'siempre', lec = 'se adopta aun sin reindexar';
            otherwise,      lec = sprintf('reindexar al menos cada %.1f días', A.Pmax);
        end
        fprintf('%-6s %8.0f %7.3f %6.1f %8.3f %8.3f %10.1f  %s\n', reps{i}, N, p.Qs, ks, ...
                A.thetaB, A.thetaT, A.Pmax, lec);
        fprintf(fid,'%s,%d,%.4f,%.2f,%.4f,%.4f,%.2f,%s\n', reps{i}, N, p.Qs, ks, ...
                A.thetaB, A.thetaT, A.Pmax, lec);
    end
end
fclose(fid);
