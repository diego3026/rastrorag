function A = MS26_E11_analitica(p)
%MS26_E11_ANALITICA Umbrales analíticos del Modelo Semilla (P-PRO-05).
%
%   Entre reindexaciones:  dD/dt = c(1-D),  Q = Qs(1 - gamma*D)
%                          dT/dt = eps + T[a(Q - q0) - bT]
%   Reindexación (reinicio D -> 0) cuando Q <= theta, es decir D >= Dmax,
%   con Dmax = (1 - theta/Qs)/gamma, y nunca antes de tau días desde la anterior.
%
%   Resultados (con eps = 0):
%   - Borde (BEB): si Dmax >= 1 el equilibrio D* = 1 nunca toca la regla y no
%     se reindexa.  theta_B = Qs(1 - gamma).
%   - Ciclo diente de sierra con período P = max(L/c, tau),  L = -ln(1 - Dmax).
%   - Desfase medio del ciclo:  Dbar = 1 - (1 - e^{-cP})/(cP).
%   - Multiplicador de Floquet de T = 0 en un ciclo: exp(a P (Qbar - q0)):
%     transcrítica (adopción) exactamente cuando Qbar = q0, es decir
%     Dbar = Dcrit = (1 - q0/Qs)/gamma.
%   - Presupuesto: la regla tau manda cuando L/c < tau, es decir
%     theta > theta_P(c) = Qs(1 - gamma(1 - e^{-c tau})).
A.Dcrit  = (1 - p.q0/p.Qs)/p.gamma;
A.thetaB = p.Qs*(1 - p.gamma);
Dbar_x   = @(x) 1 - x./(-log(1 - x));            % desfase medio con Dmax = x
Dbar_ct  = @(u) 1 - (1 - exp(-u))./u;             % desfase medio con c*P = u
A.Dbar_x = Dbar_x;
A.thetaP = @(c) p.Qs*(1 - p.gamma*(1 - exp(-c*p.tau)));

if A.Dcrit <= 0                 % ni con el índice al día se alcanza q0
    A.caso = 'nunca'; A.xT = NaN; A.thetaT = NaN; A.cT = NaN; A.Pmax = 0;
elseif A.Dcrit >= 1 - 1e-12 || p.Qs*(1 - p.gamma) >= p.q0
    A.caso = 'siempre'; A.xT = 1; A.thetaT = -Inf; A.cT = Inf; A.Pmax = Inf;
else
    A.caso = 'umbral';
    A.xT     = fzero(@(x) Dbar_x(x) - A.Dcrit, [1e-9 1-1e-9]);  % Dmax crítico
    A.thetaT = p.Qs*(1 - p.gamma*A.xT);                          % theta crítico
    A.LT     = -log(1 - A.xT);
    A.Pmax   = A.LT/p.c;                    % días máximos entre reindexaciones
    A.cT     = fzero(@(u) Dbar_ct(u) - A.Dcrit, [1e-9 50])/p.tau; % c crítico con presupuesto
    A.cCod2  = A.LT/p.tau;                  % punto codim 2: transcrítica x presupuesto
end
end
