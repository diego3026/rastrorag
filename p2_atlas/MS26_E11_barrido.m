function R = MS26_E11_barrido(p, campo, vals, tfin, trec)
%MS26_E11_BARRIDO Barrido codim 1 con continuación (el estado final de un
%   punto es la condición inicial del siguiente). Llamar con vals y con
%   fliplr(vals) para el barrido de ida y el de vuelta.
x = [0 0.5];
for j = 1:numel(vals)
    p.(campo) = vals(j);
    S = MS26_E11_simular(p, tfin, x, trec);
    R(j) = struct('Tmean',S.Tmean,'Qbar',S.Qbar,'Qmin',S.Qmin,'Qmax',S.Qmax, ...
                  'P',S.P,'lambda',S.lambda); %#ok<AGROW>
    x = S.xf;                      % continuación desde el último estado
end
end
