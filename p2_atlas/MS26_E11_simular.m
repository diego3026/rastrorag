function S = MS26_E11_simular(p, tfin, x0, trec)
%MS26_E11_SIMULAR Simulación híbrida con detección de eventos (ode45 + Events).
%   S = MS26_E11_simular(p, tfin, x0, trec)
%   p    : parámetros (MS26_E11_parametros)
%   tfin : días simulados
%   x0   : estado inicial [D0 T0]
%   trec : días finales usados para medir el régimen (los anteriores son transitorio)
%
%   La reindexación es un reinicio D -> 0 que ocurre cuando Q(D) = theta
%   (evento con dirección creciente en D), nunca antes de p.tau días desde la
%   anterior. No se usa paso fijo para el reinicio.
Dmax = (1 - p.theta/p.Qs)/p.gamma;
f = @(t,x) [p.c*(1 - x(1)); ...
            p.eps + x(2)*(p.a*(p.Qs*(1 - p.gamma*x(1)) - p.q0) - p.b*x(2))];
o0 = odeset('RelTol',1e-8,'AbsTol',1e-10,'MaxStep',0.5);
oE = odeset(o0,'Events',@(t,x) evento(t,x,Dmax));

t = 0; x = x0(:)'; tl = -Inf;          % tl: hora de la última reindexación
tt = t; xx = x; R = [];
while t < tfin - 1e-12
    if Dmax >= 1                       % la regla nunca se activa
        [ts,xs] = ode45(f,[t tfin],x,o0);
    elseif Dmax <= x(1)                % ya bajo el umbral: esperar presupuesto
        ts = t; xs = x;
        if t < tl + p.tau
            [ts,xs] = ode45(f,[t min(tl + p.tau, tfin)],x,o0);
        end
    else
        [ts,xs] = ode45(f,[t tfin],x,oE);
        if ts(end) < tfin - 1e-12 && ts(end) < tl + p.tau
            % llegó al umbral antes de que el presupuesto lo permita
            tt = [tt; ts(2:end)]; xx = [xx; xs(2:end,:)];
            t = ts(end); x = xs(end,:);
            [ts,xs] = ode45(f,[t min(tl + p.tau, tfin)],x,o0);
        end
    end
    tt = [tt; ts(2:end)]; xx = [xx; xs(2:end,:)];
    t = ts(end); x = xs(end,:);
    if t < tfin - 1e-12                % reindexar
        x(1) = 0; tl = t; R(end+1) = t; %#ok<AGROW>
        tt = [tt; t]; xx = [xx; x];
    end
end

Q = p.Qs*(1 - p.gamma*xx(:,1));
S.t = tt; S.D = xx(:,1); S.T = xx(:,2); S.Q = Q; S.resets = R; S.xf = x;
% Medidas del régimen en la ventana final
w = tt >= tfin - trec;
tw = tt(w); dt = tw(end) - tw(1);
S.Tmean = trapz(tw, S.T(w))/dt;
S.Tmin = min(S.T(w)); S.Tmax = max(S.T(w));
S.Qbar  = trapz(tw, Q(w))/dt;
S.Qmin  = min(Q(w)); S.Qmax = max(Q(w));
% Exponente transversal (dirección T): promedio de df2/dT a lo largo de la órbita
S.lambda = trapz(tw, p.a*(Q(w) - p.q0) - 2*p.b*S.T(w))/dt;
Rw = R(R >= tfin - trec);
if numel(Rw) >= 2, S.P = mean(diff(Rw)); else, S.P = Inf; end
S.nreset = numel(Rw);
end

function [v,term,dir] = evento(~,x,Dmax)
v = x(1) - Dmax; term = 1; dir = 1;
end
