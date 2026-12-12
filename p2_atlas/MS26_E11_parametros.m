function p = MS26_E11_parametros(rep, N)
%MS26_E11_PARAMETROS Valores nominales del Modelo Semilla (E11, Atlas V0).
%   p = MS26_E11_parametros()             -> Grafo, N = 1e5 fragmentos
%   p = MS26_E11_parametros('AST', 1e4)   -> otra representación / tamaño
%
%   Estados:  D = fracción del índice desactualizada (0 a 1)
%             T = confianza o adopción del equipo (0 a 1)
%   Tiempo en días. Todos los valores son SUPUESTOS o SINTÉTICOS (ver tabla
%   de variables del Reporte V0); ninguno está medido todavía.
if nargin < 1, rep = 'Grafo'; end
if nargin < 2, N = 1e5; end

p.rep   = rep;
p.N     = N;
p.Qs    = MS26_E11_Qstar(rep, N); % techo de calidad con índice al día (modelo de techo)
p.gamma = 0.40;   % pérdida relativa de calidad con el índice 100 % desfasado [-]
p.q0    = 0.55;   % calidad mínima que el equipo espera para seguir usándolo [-]
p.a     = 2.0;    % sensibilidad de la confianza al excedente de calidad [1/día]
p.b     = 0.20;   % freno de la confianza (saturación) [1/día]
p.eps   = 1e-4;   % llegada de usuarios nuevos que prueban el asistente [1/día]
p.c     = 0.05;   % tasa de cambio del código (fracción del índice que envejece) [1/día]
p.tau   = 1.0;    % intervalo mínimo entre reindexaciones (presupuesto) [día]
p.theta = 0.55;   % umbral de calidad que dispara la reindexación [-]  <- decisión
end
