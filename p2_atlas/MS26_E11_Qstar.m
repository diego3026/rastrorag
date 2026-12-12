function [Qs, kstar] = MS26_E11_Qstar(rep, N)
%MS26_E11_QSTAR Techo de calidad Q* y fragmentos óptimos k* (modelo de techo).
%   Usa los parámetros ajustados por MS26_E11_techo_calidad.m con datos
%   SINTÉTICOS (semilla rng(7)):
%   Q(k,N) = (a - b*log10(N/1000))*(1 - exp(-k/kr)) - lambda*k
%   k* = kr*ln(Qmax/(lambda*kr)),  Q* = Q(k*,N)
switch lower(rep)
    case 'texto', P = [0.8270 0.1001 3.0925 0.0064];
    case 'ast',   P = [0.8121 0.0630 4.2121 0.0053];
    case 'grafo', P = [0.7506 0.0300 4.9186 0.0035];
    otherwise, error('Representación desconocida: %s', rep);
end
Qmax  = P(1) - P(2)*log10(N/1000);
kstar = P(3)*log(Qmax/(P(4)*P(3)));
Qs    = Qmax*(1 - exp(-kstar/P(3))) - P(4)*kstar;
end
