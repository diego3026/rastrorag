function G = MS26_E11_rejilla(p, C, TH, dt, tfin, trec)
%MS26_E11_REJILLA Barrido vectorizado de muchos puntos (c, theta) a la vez.
%   Se usa para el plano codim 2, donde correr ode45 con eventos en cada
%   punto sería demasiado lento. D se avanza con su solución exacta entre
%   pasos; T con Runge-Kutta 4 de paso fijo dt. El reinicio se aplica al
%   final del paso en que D cruza el umbral (error de sincronía <= dt).
%   Las pruebas de artefacto (dt/2, transitorio doble, comparación con la
%   versión con eventos) están en MS26_E11_Atlas_A3_codim2.m.
C = C(:); TH = TH(:); n = numel(C);
Dmax = (1 - TH/p.Qs)/p.gamma;
D = zeros(n,1); T = 0.5*ones(n,1); tl = -Inf(n,1);
g = @(T,D) p.eps + T.*(p.a*(p.Qs*(1 - p.gamma*D) - p.q0) - p.b*T);
eh = exp(-C*dt/2); e1 = exp(-C*dt);
nst = round(tfin/dt); t0w = tfin - trec;
sT = zeros(n,1); sQ = sT; sL = sT; nr = sT; r1 = NaN(n,1); rN = r1;
Tmin = Inf(n,1); Tmax = -Inf(n,1);
for s = 1:nst
    t  = s*dt;
    Dh = 1 - (1 - D).*eh; D2 = 1 - (1 - D).*e1;
    k1 = g(T,D); k2 = g(T + dt/2*k1,Dh); k3 = g(T + dt/2*k2,Dh); k4 = g(T + dt*k3,D2);
    T  = T + dt/6*(k1 + 2*k2 + 2*k3 + k4);
    D  = D2;
    hit = (D >= Dmax) & (t - tl >= p.tau - 1e-9);
    D(hit) = 0; tl(hit) = t;
    if t > t0w
        Q  = p.Qs*(1 - p.gamma*D);
        sT = sT + T*dt; sQ = sQ + Q*dt;
        sL = sL + (p.a*(Q - p.q0) - 2*p.b*T)*dt;
        Tmin = min(Tmin,T); Tmax = max(Tmax,T);
        nr(hit) = nr(hit) + 1;
        r1(hit & isnan(r1)) = t; rN(hit) = t;
    end
end
G.Tmean = sT/trec; G.Qbar = sQ/trec; G.lambda = sL/trec;
G.Tmin = Tmin; G.Tmax = Tmax; G.nreset = nr;
G.P = (rN - r1)./max(nr - 1,1); G.P(nr < 2) = Inf;
adopt  = G.Tmean > 0.05;
sierra = nr >= 2;
presup = sierra & (G.P <= p.tau + 1.5*dt);
% 1 sin reindexar·abandono 2 sin reindexar·adopción 3 sierra·abandono
% 4 sierra·adopción 5 presupuesto·abandono 6 presupuesto·adopción
G.clase = 1 + adopt + 2*(sierra & ~presup) + 4*presup;
end
